import { useEffect, useState } from 'react';
import {
  login,
  register,
  fetchMaps,
  fetchMyProgress,
  completeMap,
  logPhoto,
  type CameraAbility,
  type MapDto,
  type PlayerProgressDto,
} from './api/client';
import { GameScene, MAP_NODES, type TeleportNode } from './components/GameScene';
import { HudOverlay } from './components/HudOverlay';
import { PolaroidModal } from './components/PolaroidModal';
import type { DetectionResult } from './utils/photoDetection';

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

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = isRegister ? await register(email, password) : await login(email, password);
      setToken(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Hata oluştu');
    }
  };

  const handleStartMap = (map: MapDto) => {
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
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setSelectedMap(null);
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
        <form
          onSubmit={handleAuth}
          className="w-full max-w-md space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        >
          <h1 className="text-2xl font-bold text-amber-400">Kamera Tamiri 3D</h1>
          <p className="text-sm text-zinc-400">
            5 haritaya dağılan kamera parçalarını bul ve perspektif bulmacalarını çöz.
          </p>
          {authError && <div className="rounded bg-rose-950 p-2 text-sm text-rose-300">{authError}</div>}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-posta"
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifre"
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-amber-500 py-2.5 font-semibold text-zinc-950 hover:bg-amber-400"
          >
            {isRegister ? 'Kayıt Ol' : 'Giriş Yap'}
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="w-full text-center text-xs text-zinc-400 hover:text-white"
          >
            {isRegister ? 'Zaten hesabın var mı? Giriş yap' : 'Hesabın yok mu? Kayıt ol'}
          </button>
        </form>
      </div>
    );
  }

  if (!selectedMap) {
    return (
      <div className="min-h-screen overflow-y-auto bg-zinc-950 p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-amber-400">Harita Seçimi</h1>
              <p className="text-sm text-zinc-400">Kameranı tamir etmek için bir harita seç.</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              Çıkış Yap
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {maps.map((m) => {
              const done = progress.some((p) => p.mapId === m.id && p.isCompleted);
              return (
                <div
                  key={m.id}
                  className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-amber-400">{m.name}</span>
                      {done && (
                        <span className="rounded-full bg-emerald-950 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                          Tamamlandı
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-zinc-400">{m.description}</p>
                  </div>
                  <button
                    onClick={() => handleStartMap(m)}
                    className="mt-4 w-full rounded-lg bg-amber-500 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
                  >
                    {done ? 'Tekrar Oyna' : 'Başla'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-zinc-950">
      <GameScene
        map={selectedMap}
        activeAbility={activeAbility}
        currentNode={currentNode}
        onSelectNode={setCurrentNode}
        captureSignal={captureSignal}
        onCaptured={handleCaptured}
      />

      <HudOverlay
        currentMap={selectedMap}
        activeAbility={activeAbility}
        unlockedAbilities={unlockedAbilities}
        currentNodeName={currentNode.name}
        onSelectAbility={setActiveAbility}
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
