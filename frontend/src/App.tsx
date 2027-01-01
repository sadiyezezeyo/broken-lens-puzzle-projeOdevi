import { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, CheckCircle2, Sparkles } from 'lucide-react';
import {
  collectItem,
  completeMap,
  fetchCollectibles,
  fetchLeaderboard,
  fetchMaps,
  fetchMyProgress,
  login,
  logPhoto,
  register,
  resetProgress,
  type CameraAbility,
  type CollectibleItemDto,
  type LeaderboardEntryDto,
  type MapDto,
  type PlayerProgressDto,
} from './api/client';
import { GameScene } from './components/GameScene';
import { HudOverlay } from './components/HudOverlay';
import { PolaroidModal } from './components/PolaroidModal';
import { ComicStoryModal } from './components/ComicStoryModal';
import { WorldMapScreen } from './components/WorldMapScreen';
import { SettingsModal, type GameSettings } from './components/SettingsModal';
import { CollectiblesModal } from './components/CollectiblesModal';
import type { DetectionResult } from './utils/photoDetection';
import { playCollectibleSound, setAudioSettings } from './utils/soundEffects';

const DEFAULT_FOV = typeof window !== 'undefined' && window.innerWidth < 640 ? 76 : 65;

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('cp_token'));
  const [userEmail, setUserEmail] = useState<string>(() => localStorage.getItem('cp_email') ?? 'Gezgin');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('player@camerapuzzle.local');
  const [password, setPassword] = useState('Player123!');
  const [authError, setAuthError] = useState('');

  const [maps, setMaps] = useState<MapDto[]>([]);
  const [progress, setProgress] = useState<PlayerProgressDto[]>([]);
  const [collectibles, setCollectibles] = useState<CollectibleItemDto[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntryDto[]>([]);

  const [selectedMap, setSelectedMap] = useState<MapDto | null>(null);
  const [activeAbility, setActiveAbility] = useState<CameraAbility>(1);
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);
  const [nodeName, setNodeName] = useState('Başlangıç Noktası');
  const [captureTrigger, setCaptureTrigger] = useState(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [joystickInput, setJoystickInput] = useState({ x: 0, y: 0 });

  const [showSettings, setShowSettings] = useState(false);
  const [showCollectibles, setShowCollectibles] = useState(false);
  const [collectibleNotice, setCollectibleNotice] = useState<string | null>(null);
  const [storyMode, setStoryMode] = useState<'intro' | 'finale' | null>(null);

  const [settings, setSettings] = useState<GameSettings>(() => ({
    musicEnabled: false,
    musicVolume: 0.35,
    sfxEnabled: true,
    sfxVolume: 0.7,
    fov: DEFAULT_FOV,
    hudScale: 1,
  }));

  const [capturedPhoto, setCapturedPhoto] = useState<{
    dataUrl: string;
    detection: DetectionResult;
  } | null>(null);

  useEffect(() => {
    setAudioSettings(settings);
  }, [settings]);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [m, p, c, lb] = await Promise.all([
        fetchMaps(),
        fetchMyProgress(),
        fetchCollectibles(),
        fetchLeaderboard(),
      ]);
      setMaps(m);
      setProgress(p);
      setCollectibles(c);
      setLeaderboard(lb);
    } catch {
      // keep state
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const passwordChecks = useMemo(
    () => [
      { label: 'En az 6 karakter', ok: password.length >= 6 },
      { label: 'En az 1 rakam (0–9)', ok: /\d/.test(password) },
      { label: 'Büyük/küçük harf (önerilen)', ok: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    ],
    [password],
  );

  const completedAbilities = useMemo(() => {
    const completedIds = new Set(progress.filter((p) => p.isCompleted).map((p) => p.mapId));
    return maps.filter((m) => completedIds.has(m.id)).map((m) => m.requiredAbility);
  }, [maps, progress]);

  const unlockedAbilities = useMemo<CameraAbility[]>(() => {
    const set = new Set<CameraAbility>([1]);
    const completedIds = new Set(progress.filter((p) => p.isCompleted).map((p) => p.mapId));
    maps.forEach((m) => {
      if (completedIds.has(m.id)) set.add(m.unlockedAbility);
    });
    if (selectedMap) set.add(selectedMap.requiredAbility);
    return Array.from(set);
  }, [maps, progress, selectedMap]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = authMode === 'login' ? await login(email, password) : await register(email, password);
      setToken(res.token);
      setUserEmail(res.email);
    } catch {
      setAuthError('İşlem başarısız. E-posta veya şifre kurallarını kontrol et.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('cp_token');
    localStorage.removeItem('cp_role');
    localStorage.removeItem('cp_email');
    setToken(null);
    setSelectedMap(null);
    setSettings((s) => ({ ...s, musicEnabled: false }));
  };

  const startMap = (map: MapDto) => {
    setSelectedMap(map);
    setCurrentNodeIndex(0);
    setNodeName('Başlangıç Noktası');
    setActiveAbility(1);
    setStartTime(Date.now());
    setCapturedPhoto(null);
  };

  const handleContinue = () => {
    if (maps.length === 0) return;
    const completedIds = new Set(progress.filter((p) => p.isCompleted).map((p) => p.mapId));
    const nextMap = maps.find((m) => !completedIds.has(m.id)) ?? maps[0];
    startMap(nextMap);
  };

  const handleNewGame = async () => {
    if (!window.confirm('Tüm harita ilerlemen ve koleksiyonların sıfırlanacak. Yeni oyun başlatılsın mı?')) return;
    try {
      await resetProgress();
      await loadData();
      if (maps.length > 0) startMap(maps[0]);
    } catch {
      alert('İlerleme sıfırlanırken bir hata oluştu.');
    }
  };

  const handleToggleLandscape = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      const orientation = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
      if (orientation?.lock) {
        await orientation.lock('landscape');
      }
    } catch {
      alert('Tam ekran açıldı. Tarayıcın otomatik döndürmüyorsa telefonunu yan çevirebilirsin.');
    }
  };

  const handlePhotoCaptured = useCallback(
    (dataUrl: string, detection: DetectionResult, capturedNode: string) => {
      setCapturedPhoto({ dataUrl, detection });
      if (selectedMap) {
        logPhoto(selectedMap.id, capturedNode, activeAbility, detection.detected);
      }
    },
    [activeAbility, selectedMap],
  );

  const handleCollectPart = async () => {
    if (!selectedMap) return;
    const seconds = (Date.now() - startTime) / 1000;
    const score = Math.max(100, Math.round(1000 - seconds * 5));
    await completeMap(selectedMap.id, seconds, score);
    await loadData();
    setCapturedPhoto(null);

    const next = maps.find((m) => m.orderIndex === selectedMap.orderIndex + 1);
    if (next) {
      startMap(next);
    } else {
      setSelectedMap(null);
      setStoryMode('finale');
    }
  };

  const handleCollectItem = async (item: CollectibleItemDto) => {
    if (item.isFound) return;
    try {
      const updated = await collectItem(item.id);
      playCollectibleSound();
      setCollectibles((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setCollectibleNotice(`Koleksiyon Parçası Bulundu: ${updated.name}!`);
      setTimeout(() => setCollectibleNotice(null), 3500);
    } catch {
      // ignore
    }
  };

  const currentCollectible = useMemo(
    () => (selectedMap ? collectibles.find((c) => c.mapId === selectedMap.id) ?? null : null),
    [collectibles, selectedMap],
  );

  const foundCount = collectibles.filter((c) => c.isFound).length;

  // Scenic atmospheric background (blurred before login, crisp after login!)
  if (!token || !selectedMap) {
    return (
      <div className="relative min-h-screen overflow-x-hidden overflow-y-auto bg-slate-950">
        {/* Atmospheric scenic background */}
        <div
          className={`fixed inset-0 bg-cover bg-center transition-all duration-700 ${
            !token ? 'scale-105 blur-xl brightness-75' : 'scale-100 blur-0 brightness-90'
          }`}
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(15,23,42,0.55), rgba(49,16,94,0.45)), url('/comic/finale-2.jpg')`,
          }}
        />

        {!token ? (
          <div className="relative z-10 flex min-h-screen items-center justify-center p-4 py-8">
            <div className="w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/75 p-7 text-slate-100 shadow-2xl backdrop-blur-lg">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                  <Camera className="h-6 w-6" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <Sparkles className="h-3 w-3" /> Kayıp Lens Macerası
                  </span>
                  <h1 className="text-2xl font-extrabold tracking-tight">Kamera Tamiri 3D</h1>
                </div>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/50 p-1">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    authMode === 'login' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  Giriş Yap
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    authMode === 'register' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  Kayıt Ol
                </button>
              </div>

              <form onSubmit={handleAuth} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifre"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />

                {authMode === 'register' && (
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-2.5 text-[11px]">
                    {passwordChecks.map((rule) => (
                      <div
                        key={rule.label}
                        className={`flex items-center gap-1.5 ${rule.ok ? 'text-emerald-300' : 'text-slate-400'}`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                )}

                {authError && (
                  <p className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-400 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-300"
                >
                  {authMode === 'login' ? 'Giriş Yap & Keşfe Başla' : 'Hesap Oluştur'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="relative z-10">
            <WorldMapScreen
              userEmail={userEmail}
              maps={maps}
              progress={progress}
              collectibles={collectibles}
              leaderboard={leaderboard}
              onStartMap={startMap}
              onNewGame={handleNewGame}
              onContinue={handleContinue}
              onOpenSettings={() => setShowSettings(true)}
              onOpenCollectibles={() => setShowCollectibles(true)}
              onLogout={handleLogout}
            />
          </div>
        )}

        {showSettings && (
          <SettingsModal
            settings={settings}
            onChange={setSettings}
            onClose={() => setShowSettings(false)}
            onToggleLandscape={handleToggleLandscape}
          />
        )}

        {showCollectibles && (
          <CollectiblesModal items={collectibles} onClose={() => setShowCollectibles(false)} />
        )}

        {storyMode && (
          <ComicStoryModal
            mode={storyMode}
            onFinish={() => setStoryMode(null)}
            onResetGame={async () => {
              setStoryMode(null);
              await handleNewGame();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden touch-none bg-slate-950">
      <GameScene
        map={selectedMap}
        activeAbility={activeAbility}
        unlockedAbilities={unlockedAbilities}
        completedAbilities={completedAbilities}
        currentNodeIndex={currentNodeIndex}
        onNodeChange={(idx, name) => {
          setCurrentNodeIndex(idx);
          setNodeName(name);
        }}
        onToggleAbility={(ability) => setActiveAbility((prev) => (prev === ability ? 1 : ability))}
        captureTrigger={captureTrigger}
        onPhotoCaptured={handlePhotoCaptured}
        fov={settings.fov}
        joystickInput={joystickInput}
        collectible={currentCollectible}
        onCollectItem={handleCollectItem}
      />

      <HudOverlay
        map={selectedMap}
        activeAbility={activeAbility}
        unlockedAbilities={unlockedAbilities}
        onSelectAbility={setActiveAbility}
        onCapture={() => setCaptureTrigger((c) => c + 1)}
        onBackToMaps={() => setSelectedMap(null)}
        onLogout={handleLogout}
        onOpenSettings={() => setShowSettings(true)}
        onOpenCollectibles={() => setShowCollectibles(true)}
        onToggleLandscape={handleToggleLandscape}
        onJoystickChange={setJoystickInput}
        nodeName={nodeName}
        hudScale={settings.hudScale}
        collectibleNotice={collectibleNotice}
        collectibleCountText={`${foundCount}/${collectibles.length}`}
      />

      {capturedPhoto && (
        <PolaroidModal
          imageDataUrl={capturedPhoto.dataUrl}
          detected={capturedPhoto.detection.detected}
          reason={capturedPhoto.detection.reason}
          partName={selectedMap.cameraParts[0]?.name ?? 'Kamera Parçası'}
          onClose={() => setCapturedPhoto(null)}
          onCollect={handleCollectPart}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onChange={setSettings}
          onClose={() => setShowSettings(false)}
          onToggleLandscape={handleToggleLandscape}
        />
      )}

      {showCollectibles && (
        <CollectiblesModal items={collectibles} onClose={() => setShowCollectibles(false)} />
      )}
    </div>
  );
}
