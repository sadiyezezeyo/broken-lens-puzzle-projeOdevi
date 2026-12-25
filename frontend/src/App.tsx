import { useEffect, useState } from 'react';
import { Camera, Check, Circle, Sparkles, Compass, LogOut, RotateCcw, BookOpen } from 'lucide-react';
import {
  login,
  register,
  fetchMaps,
  fetchMyProgress,
  completeMap,
  logPhoto,
  resetProgress,
  type CameraAbility,
  type MapDto,
  type PlayerProgressDto,
} from './api/client';
import { GameScene, MAP_NODES, type TeleportNode } from './components/GameScene';
import { HudOverlay } from './components/HudOverlay';
import { PolaroidModal } from './components/PolaroidModal';
import { ComicStoryModal } from './components/ComicStoryModal';
import type { DetectionResult } from './utils/photoDetection';
import { playPartToggleSound } from './utils/soundEffects';

const MAP_THEMES: Record<number, { cardBg: string; badge: string; tag: string }> = {
  1: {
    cardBg: 'bg-sky-100',
    badge: 'bg-sky-400 text-zinc-950',
    tag: '1. BÖLÜM • ORMAN & IRMAK',
  },
  2: {
    cardBg: 'bg-orange-100',
    badge: 'bg-orange-400 text-zinc-950',
    tag: '2. BÖLÜM • GÜN BATIMI',
  },
  3: {
    cardBg: 'bg-indigo-100',
    badge: 'bg-indigo-400 text-zinc-950',
    tag: '3. BÖLÜM • GECE ŞEHRİ',
  },
  4: {
    cardBg: 'bg-teal-100',
    badge: 'bg-teal-400 text-zinc-950',
    tag: '4. BÖLÜM • TURKUAZ SAHİL',
  },
  5: {
    cardBg: 'bg-purple-100',
    badge: 'bg-purple-400 text-zinc-950',
    tag: '5. BÖLÜM • GALAKSİ',
  },
};

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('cp_token'));
  const [email, setEmail] = useState('player@camerapuzzle.local');
  const [password, setPassword] = useState('Player123!');
  const [isRegister, setIsRegister] = useState(false);
  const [authError, setAuthError] = useState('');

  const [maps, setMaps] = useState<MapDto[]>([]);
  const [progress, setProgress] = useState<PlayerProgressDto[]>([]);
  const [selectedMap, setSelectedMap] = useState<MapDto | null>(null);
  const [activeAbility, setActiveAbility] = useState<CameraAbility>(1);
  const [unlockedAbilities, setUnlockedAbilities] = useState<CameraAbility[]>([1]);
  const [currentNode, setCurrentNode] = useState<TeleportNode>(MAP_NODES[1][0]);

  const [captureSignal, setCaptureSignal] = useState(0);
  const [polaroid, setPolaroid] = useState<{
    dataUrl: string;
    result: DetectionResult;
  } | null>(null);
  const [mapStartTime, setMapStartTime] = useState<number>(Date.now());
  const [showIntro, setShowIntro] = useState<boolean>(
    () => !!localStorage.getItem('cp_token') && !localStorage.getItem('cp_intro_seen')
  );
  const [showFinale, setShowFinale] = useState<boolean>(false);

  useEffect(() => {
    if (!token) return;
    Promise.all([fetchMaps(), fetchMyProgress()])
      .then(([m, p]) => {
        setMaps(m);
        setProgress(p);
        const unlocked: CameraAbility[] = [1];
        p.filter((x) => x.isCompleted).forEach((x) => {
          const found = m.find((mp) => mp.id === x.mapId);
          if (found && !unlocked.includes(found.unlockedAbility)) {
            unlocked.push(found.unlockedAbility);
          }
        });
        setUnlockedAbilities(unlocked);
      })
      .catch(() => {});
  }, [token]);

  const passwordRules = [
    { label: 'En az 6 karakter', valid: password.length >= 6 },
    { label: 'En az 1 büyük harf (A-Z)', valid: /[A-Z]/.test(password) },
    { label: 'En az 1 küçük harf (a-z)', valid: /[a-z]/.test(password) },
    { label: 'En az 1 rakam (0-9)', valid: /\d/.test(password) },
    { label: 'En az 1 özel karakter (!@#$% vb.)', valid: /[^A-Za-z0-9]/.test(password) },
  ];

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = isRegister ? await register(email, password) : await login(email, password);
      setToken(res.token);
      if (!localStorage.getItem('cp_intro_seen')) {
        setShowIntro(true);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Hata oluştu');
    }
  };

  const handleStartMap = (map: MapDto) => {
    setCaptureSignal(0);
    setPolaroid(null);
    setSelectedMap(map);
    setActiveAbility(1);
    const nodes = MAP_NODES[map.orderIndex] || MAP_NODES[1];
    setCurrentNode(nodes[0]);
    setMapStartTime(Date.now());
  };

  const handleCaptured = (dataUrl: string, result: DetectionResult) => {
    if (!selectedMap) return;
    logPhoto(selectedMap.id, currentNode.name, activeAbility, result.detected);
    setPolaroid({ dataUrl, result });
  };

  const handleCollectPart = async () => {
    if (!selectedMap) return;
    const completedOrder = selectedMap.orderIndex;
    const elapsed = Math.max(1, (Date.now() - mapStartTime) / 1000);
    const score = Math.max(100, Math.round(1000 - elapsed * 10));
    await completeMap(selectedMap.id, elapsed, score);
    if (!unlockedAbilities.includes(selectedMap.unlockedAbility)) {
      setUnlockedAbilities([...unlockedAbilities, selectedMap.unlockedAbility]);
    }
    const updatedProgress = await fetchMyProgress();
    setProgress(updatedProgress);
    setPolaroid(null);
    setSelectedMap(null);
    if (completedOrder === 5) {
      setShowFinale(true);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setSelectedMap(null);
  };

  const handleResetAll = async () => {
    if (!window.confirm('Tüm harita ilerlemen ve topladığın kamera parçaları sıfırlanacak. Emin misin?')) {
      return;
    }
    try {
      await resetProgress();
      setProgress([]);
      setUnlockedAbilities([1]);
    } catch {
      alert('İlerleme sıfırlanırken bir hata oluştu.');
    }
  };

  if (!token) {
    return (
      <div
        className="relative flex min-h-screen items-center justify-center overflow-x-hidden overflow-y-auto bg-amber-300 p-4 py-8"
        style={{
          backgroundImage: 'radial-gradient(rgba(9,9,11,0.14) 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }}
      >
        <form
          onSubmit={handleAuth}
          className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border-4 border-black bg-amber-50 p-6 text-zinc-950 shadow-[8px_8px_0px_#000]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-3 border-black bg-amber-400 text-zinc-950 shadow-[3px_3px_0px_#000]">
              <Camera className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-block rounded border-2 border-black bg-orange-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
                SAYI #1 • ÇİZGİ ROMAN MACERASI
              </span>
              <h1 className="mt-0.5 text-xl font-black text-zinc-950">Kamera Tamiri 3D</h1>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl border-3 border-black bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setAuthError('');
              }}
              className={`rounded-lg py-2 text-xs font-black transition ${
                !isRegister ? 'border-2 border-black bg-amber-400 text-zinc-950' : 'text-zinc-600 hover:text-black'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setAuthError('');
              }}
              className={`rounded-lg py-2 text-xs font-black transition ${
                isRegister ? 'border-2 border-black bg-amber-400 text-zinc-950' : 'text-zinc-600 hover:text-black'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          {authError && (
            <div className="rounded-xl border-2 border-black bg-rose-200 p-2.5 text-xs font-bold text-rose-900">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta"
              required
              className="w-full rounded-xl border-3 border-black bg-white px-3.5 py-2.5 text-sm font-semibold text-zinc-950 outline-none focus:bg-amber-50"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifre (örn: Sifre123!)"
              required
              className="w-full rounded-xl border-3 border-black bg-white px-3.5 py-2.5 text-sm font-semibold text-zinc-950 outline-none focus:bg-amber-50"
            />
          </div>

          {isRegister && (
            <div className="rounded-xl border-3 border-black bg-white p-3 text-xs">
              <div className="mb-1.5 font-black text-zinc-950">
                Şifre Kuralları (Örn: <span className="font-mono">Sifre123!</span>)
              </div>
              <ul className="space-y-1 font-semibold">
                {passwordRules.map((rule) => (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-2 ${
                      rule.valid ? 'text-emerald-700' : 'text-zinc-500'
                    }`}
                  >
                    {rule.valid ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Circle className="h-3 w-3 shrink-0" />
                    )}
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl border-3 border-black bg-amber-400 py-3 text-sm font-black uppercase tracking-wide text-zinc-950 shadow-[4px_4px_0px_#000] transition hover:bg-amber-300 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#000]"
          >
            {isRegister ? 'Hesap Oluştur' : 'Vizöre Gir!'}
          </button>
        </form>
      </div>
    );
  }

  const STORY_MAP_COPY: Record<number, { title: string; desc: string }> = {
    1: {
      title: '1. Orman & Irmak — Kayıp Objektif',
      desc: 'Gözlerini açtığın bu ormanda düşen kameranın ana objektif halkası kayanın arkasına savrulmuş. Köprüden ve avlulardan bakarak onu fotoğrafla.',
    },
    2: {
      title: '2. Gün Batımı Çayırlığı — Telefoto Mercek',
      desc: 'Kameranın uzakları yakınlaştıran telefoto merceği saat kulesinin tepesinde parlıyor. Zoom özelliğini takıp kadraja al.',
    },
    3: {
      title: '3. Karanlık Gece Şehri — Flaş Modülü',
      desc: 'Zifiri karanlık sokakta deklanşör yayı gölgelerin arasında kaybolmuş. Flaş modülünü aktif edip karanlığı aydınlat.',
    },
    4: {
      title: '4. Turkuaz Sahil — X-Ray Filtresi',
      desc: 'Sahildeki cam gözlem kabininin ardında prizma sensörü gizli. X-Ray filtresini takarak engelin arkasını gör.',
    },
    5: {
      title: '5. Kozmik Gözlemevi — Ana Çekirdek',
      desc: 'Kameranı tamamen onaracak son parça uzay yörüngesinde süzülüyor. Pozlama özelliğiyle tam kadrajın ortasındayken yakala!',
    },
  };

  if (!selectedMap) {
    return (
      <div
        className="relative min-h-screen overflow-y-auto bg-amber-300 p-4 text-zinc-950 sm:p-8"
        style={{
          backgroundImage: 'radial-gradient(rgba(9,9,11,0.12) 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }}
      >
        <div className="relative z-10 mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-4 border-black bg-amber-50 p-5 shadow-[6px_6px_0px_#000]">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border-3 border-black bg-amber-400 text-zinc-950 shadow-[3px_3px_0px_#000]">
                <Compass className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-black text-zinc-950 sm:text-2xl">
                  Kayıp Parçaların İzinde
                </h1>
                <p className="text-xs font-semibold text-zinc-700 sm:text-sm">
                  Kaza sonrası 5 farklı dünyaya dağılan kamera parçalarını fotoğraflayarak topla.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowIntro(true)}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border-3 border-black bg-sky-300 px-4 py-2 text-sm font-black text-zinc-950 shadow-[3px_3px_0px_#000] transition hover:bg-sky-200"
              >
                <BookOpen className="h-4 w-4" />
                <span>Hikâyeyi İzle</span>
              </button>
              <button
                onClick={handleResetAll}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border-3 border-black bg-orange-300 px-4 py-2 text-sm font-black text-zinc-950 shadow-[3px_3px_0px_#000] transition hover:bg-orange-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Baştan Başla (Sıfırla)</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border-3 border-black bg-rose-500 px-4 py-2 text-sm font-black text-white shadow-[3px_3px_0px_#000] transition hover:bg-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Çıkış Yap</span>
              </button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {maps.map((m) => {
              const done = progress.some((p) => p.mapId === m.id && p.isCompleted);
              const theme = MAP_THEMES[m.orderIndex] || MAP_THEMES[1];
              const storyCopy = STORY_MAP_COPY[m.orderIndex];
              return (
                <div
                  key={m.id}
                  className={`flex min-h-[240px] flex-col justify-between rounded-2xl border-4 border-black ${theme.cardBg} p-6 text-zinc-950 shadow-[6px_6px_0px_#000] transition hover:-translate-y-0.5`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-lg border-2 border-black px-2.5 py-0.5 text-[11px] font-black uppercase ${theme.badge}`}
                      >
                        {theme.tag}
                      </span>
                      {done && (
                        <span className="flex items-center gap-1 rounded-lg border-2 border-black bg-emerald-400 px-2.5 py-0.5 text-[11px] font-black text-zinc-950">
                          <Sparkles className="h-3.5 w-3.5" />
                          TAMAMLANDI!
                        </span>
                      )}
                    </div>
                    <h2 className="mt-4 text-lg font-black text-zinc-950">
                      {storyCopy ? storyCopy.title : m.name}
                    </h2>
                    <p className="mt-2 text-sm font-semibold leading-relaxed text-zinc-700">
                      {storyCopy ? storyCopy.desc : m.description}
                    </p>
                  </div>
                  <button
                    onClick={() => handleStartMap(m)}
                    className="mt-6 min-h-[46px] w-full rounded-xl border-3 border-black bg-amber-400 py-2.5 text-sm font-black uppercase tracking-wide text-zinc-950 shadow-[3px_3px_0px_#000] transition hover:bg-amber-300 active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    {done ? 'Tekrar Oyna' : 'Haritaya Gir!'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {showIntro && (
          <ComicStoryModal
            mode="intro"
            onFinish={() => {
              localStorage.setItem('cp_intro_seen', '1');
              setShowIntro(false);
            }}
          />
        )}

        {showFinale && (
          <ComicStoryModal
            mode="finale"
            onFinish={() => setShowFinale(false)}
            onResetGame={async () => {
              setShowFinale(false);
              await handleResetAll();
            }}
          />
        )}
      </div>
    );
  }

  const handleToggleAbility = (ability: CameraAbility) => {
    const next = activeAbility === ability && ability !== 1 ? 1 : ability;
    playPartToggleSound(next !== 1 || ability === 1);
    setActiveAbility(next);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden touch-none bg-zinc-950">
      <GameScene
        map={selectedMap}
        activeAbility={activeAbility}
        unlockedAbilities={unlockedAbilities}
        currentNode={currentNode}
        onSelectNode={setCurrentNode}
        onToggleAbility={handleToggleAbility}
        captureSignal={captureSignal}
        onCaptured={handleCaptured}
      />

      <HudOverlay
        currentMap={selectedMap}
        activeAbility={activeAbility}
        unlockedAbilities={unlockedAbilities}
        currentNodeName={currentNode.name}
        onSelectAbility={handleToggleAbility}
        onCapture={() => setCaptureSignal((s) => s + 1)}
        onOpenMapMenu={() => setSelectedMap(null)}
        onLogout={handleLogout}
      />

      {polaroid && (
        <PolaroidModal
          imageDataUrl={polaroid.dataUrl}
          detected={polaroid.result.detected}
          reason={polaroid.result.reason}
          partName={selectedMap.cameraParts[0]?.name || 'Kamera Parçası'}
          onCollect={handleCollectPart}
          onClose={() => setPolaroid(null)}
        />
      )}
    </div>
  );
}
