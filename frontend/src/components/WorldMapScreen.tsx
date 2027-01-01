import { useState } from 'react';
import {
  Backpack,
  CheckCircle2,
  Compass,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  Settings,
  Trophy,
  User,
} from 'lucide-react';
import type { CollectibleItemDto, LeaderboardEntryDto, MapDto, PlayerProgressDto } from '../api/client';

interface WorldMapScreenProps {
  userEmail: string;
  maps: MapDto[];
  progress: PlayerProgressDto[];
  collectibles: CollectibleItemDto[];
  leaderboard: LeaderboardEntryDto[];
  onStartMap: (map: MapDto) => void;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenSettings: () => void;
  onOpenCollectibles: () => void;
  onLogout: () => void;
}

const MAP_THEMES = [
  { badge: 'Mağara Gölü', color: 'from-purple-500 to-fuchsia-600' },
  { badge: 'Mantar Bataklığı', color: 'from-emerald-400 to-teal-600' },
  { badge: 'Yıldız Kanyonu', color: 'from-indigo-500 to-sky-500' },
  { badge: 'Çam Ormanı', color: 'from-lime-500 to-emerald-700' },
  { badge: 'Antik Tapınak', color: 'from-violet-500 to-cyan-500' },
  { badge: 'Buzul Kıyısı', color: 'from-sky-400 to-blue-700' },
  { badge: 'Gece Şehri', color: 'from-amber-400 to-rose-600' },
  { badge: 'Rüzgar Tepeleri', color: 'from-orange-400 to-pink-600' },
  { badge: 'Batık Harabeler', color: 'from-teal-400 to-cyan-700' },
  { badge: 'Kozmik Gözlemevi', color: 'from-fuchsia-500 to-purple-800' },
];

export function WorldMapScreen({
  userEmail,
  maps,
  progress,
  collectibles,
  leaderboard,
  onStartMap,
  onNewGame,
  onContinue,
  onOpenSettings,
  onOpenCollectibles,
  onLogout,
}: WorldMapScreenProps) {
  const completedIds = new Set(progress.filter((p) => p.isCompleted).map((p) => p.mapId));
  const totalScore = progress.reduce((sum, p) => sum + p.score, 0);
  const foundCollectibles = collectibles.filter((c) => c.isFound).length;

  // Determine highest unlocked orderIndex (1 is always unlocked)
  const highestCompletedOrder = maps
    .filter((m) => completedIds.has(m.id))
    .reduce((max, m) => Math.max(max, m.orderIndex), 0);
  const maxUnlockedOrder = Math.min(maps.length, highestCompletedOrder + 1);

  const [selectedMap, setSelectedMap] = useState<MapDto | null>(
    () => maps.find((m) => m.orderIndex === maxUnlockedOrder) ?? maps[0] ?? null,
  );
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const activeMap = selectedMap ?? maps[0] ?? null;
  const activeUnlocked = activeMap ? activeMap.orderIndex <= maxUnlockedOrder : false;
  const activeCompleted = activeMap ? completedIds.has(activeMap.id) : false;
  const activeCollectible = activeMap ? collectibles.find((c) => c.mapId === activeMap.id) : null;

  return (
    <div className="relative min-h-screen overflow-y-auto text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 p-4 sm:p-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/15 bg-slate-900/75 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">Keşif Haritası</h1>
              <p className="flex items-center gap-1.5 text-xs text-slate-300">
                <User className="h-3.5 w-3.5 text-sky-300" /> {userEmail} ·{' '}
                <span className="font-semibold text-amber-300">{totalScore} Puan</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onContinue}
              className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow hover:bg-amber-300"
            >
              <Play className="h-3.5 w-3.5" /> Devam Et
            </button>
            <button
              onClick={onNewGame}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Yeni Oyun
            </button>
            <button
              onClick={onOpenCollectibles}
              className="flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/25"
            >
              <Backpack className="h-3.5 w-3.5" /> Çanta ({foundCollectibles}/{collectibles.length})
            </button>
            <button
              onClick={() => setShowLeaderboard((v) => !v)}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <Trophy className="h-3.5 w-3.5 text-yellow-300" /> Sıralama
            </button>
            <button
              onClick={onOpenSettings}
              className="rounded-xl border border-white/15 bg-white/10 p-2 hover:bg-white/15"
              title="Ayarlar"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              onClick={onLogout}
              className="rounded-xl border border-rose-400/30 bg-rose-500/20 p-2 text-rose-200 hover:bg-rose-500/30"
              title="Çıkış Yap"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Leaderboard Drawer */}
        {showLeaderboard && (
          <div className="rounded-3xl border border-white/15 bg-slate-900/80 p-4 backdrop-blur-md">
            <h2 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-yellow-300">
              <Trophy className="h-4 w-4" /> Liderlik Tablosu
            </h2>
            {leaderboard.length === 0 ? (
              <p className="text-xs text-slate-400">Henüz tamamlanmış skor yok.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {leaderboard.slice(0, 6).map((entry, idx) => (
                  <div
                    key={entry.userEmail}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs"
                  >
                    <span className="truncate font-semibold">
                      #{idx + 1} {entry.userEmail}
                    </span>
                    <span className="shrink-0 font-bold text-amber-300">
                      {entry.totalScore}p ({entry.completedMaps} blm)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* World Map Path + Selected Detail */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Winding Map Grid */}
          <div className="rounded-3xl border border-white/15 bg-slate-900/75 p-5 backdrop-blur-md lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                10 Bölümlük Dünya Rotası
              </span>
              <span className="text-xs text-emerald-300">
                {completedIds.size} / {maps.length} Tamamlandı
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {maps.map((map) => {
                const isCompleted = completedIds.has(map.id);
                const isUnlocked = map.orderIndex <= maxUnlockedOrder;
                const isSelected = activeMap?.id === map.id;
                const theme = MAP_THEMES[(map.orderIndex - 1) % MAP_THEMES.length];

                return (
                  <button
                    key={map.id}
                    onClick={() => setSelectedMap(map)}
                    className={`group relative flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                      isSelected
                        ? 'border-amber-300 bg-white/15 ring-2 ring-amber-300/40'
                        : isUnlocked
                          ? 'border-white/15 bg-white/5 hover:bg-white/10'
                          : 'border-white/10 bg-slate-950/50 opacity-60'
                    }`}
                  >
                    <div
                      className={`mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.color} text-sm font-black text-white shadow-md`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : isUnlocked ? (
                        map.orderIndex
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </div>
                    <span className="line-clamp-1 text-xs font-bold text-slate-100">{theme.badge}</span>
                    <span className="mt-0.5 text-[10px] text-slate-400">
                      {isCompleted ? 'Tamamlandı' : isUnlocked ? 'Açık' : 'Kilitli'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Map Info Card */}
          {activeMap && (
            <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-slate-900/80 p-5 backdrop-blur-md">
              <div>
                <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-300">
                  Bölüm {activeMap.orderIndex} / {maps.length}
                </span>
                <h2 className="mt-3 text-xl font-bold">{activeMap.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {activeUnlocked
                    ? activeMap.description
                    : 'Bu bölge henüz kilitli. Önceki bölümü tamamlayarak yolun kilidini aç.'}
                </p>

                {activeCollectible && (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-xs">
                    <span className="font-semibold text-amber-200">Gizli Koleksiyon: </span>
                    <span className="text-slate-300">
                      {activeCollectible.isFound ? `${activeCollectible.name} (Bulundu ✓)` : 'Bu bölgede gizli bir hatıra var'}
                    </span>
                  </div>
                )}
              </div>

              <button
                disabled={!activeUnlocked}
                onClick={() => onStartMap(activeMap)}
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition ${
                  activeUnlocked
                    ? 'bg-amber-400 text-slate-950 shadow-lg hover:bg-amber-300'
                    : 'cursor-not-allowed bg-slate-800 text-slate-500'
                }`}
              >
                {activeUnlocked ? (
                  <>
                    <Play className="h-4 w-4" /> {activeCompleted ? 'Tekrar Keşfet' : 'Bölüme Gir'}
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" /> Kilitli
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
