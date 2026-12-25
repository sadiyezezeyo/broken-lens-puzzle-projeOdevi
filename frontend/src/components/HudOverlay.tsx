import { Camera, ZoomIn, Zap, Eye, Compass, Map as MapIcon, LogOut } from 'lucide-react';
import type { CameraAbility, MapDto } from '../api/client';

interface HudOverlayProps {
  currentMap: MapDto;
  activeAbility: CameraAbility;
  unlockedAbilities: CameraAbility[];
  currentNodeName: string;
  onSelectAbility: (ability: CameraAbility) => void;
  onCapture: () => void;
  onOpenMapMenu: () => void;
  onLogout: () => void;
}

const ABILITY_META: Record<CameraAbility, { label: string; icon: typeof Camera }> = {
  1: { label: 'Odak', icon: Camera },
  2: { label: 'Zoom', icon: ZoomIn },
  3: { label: 'Flaş', icon: Zap },
  4: { label: 'X-Ray', icon: Eye },
  5: { label: 'Perspektif', icon: Compass },
};

export function HudOverlay({
  currentMap,
  activeAbility,
  unlockedAbilities,
  currentNodeName,
  onSelectAbility,
  onCapture,
  onOpenMapMenu,
  onLogout,
}: HudOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto max-w-xs rounded-xl border border-white/15 bg-zinc-950/75 px-3.5 py-2.5 backdrop-blur-md">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            {currentMap.name}
          </div>
          <p className="mt-0.5 text-xs text-zinc-300">{currentMap.description}</p>
          <div className="mt-1.5 text-[11px] text-zinc-400">
            Konum: <span className="font-medium text-white">{currentNodeName}</span>
          </div>
        </div>

        <div className="pointer-events-auto flex gap-2">
          <button
            onClick={onOpenMapMenu}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-950/75 px-3 text-xs font-medium text-white backdrop-blur-md hover:bg-zinc-800"
          >
            <MapIcon className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Haritalar</span>
          </button>
          <button
            onClick={onLogout}
            aria-label="Çıkış Yap"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-zinc-950/75 text-zinc-300 backdrop-blur-md hover:bg-rose-950/80 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center Viewfinder Crosshair */}
      <div className="flex items-center justify-center">
        <div className="relative h-24 w-24 sm:h-32 sm:w-32">
          <div className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-white/60" />
          <div className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-white/60" />
          <div className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-white/60" />
          <div className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-white/60" />
          <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/80" />
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-col items-center gap-3">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-zinc-950/80 p-2 backdrop-blur-md">
          {([1, 2, 3, 4, 5] as CameraAbility[]).map((ab) => {
            const unlocked = unlockedAbilities.includes(ab);
            const active = activeAbility === ab;
            const Icon = ABILITY_META[ab].icon;
            return (
              <button
                key={ab}
                disabled={!unlocked}
                onClick={() => onSelectAbility(ab)}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
                  active
                    ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/25'
                    : unlocked
                      ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                      : 'cursor-not-allowed bg-zinc-900/50 text-zinc-600'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{ABILITY_META[ab].label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onCapture}
          className="pointer-events-auto flex min-h-[56px] min-w-[56px] items-center justify-center gap-2 rounded-full border-4 border-white bg-amber-500 px-6 py-3 font-bold text-zinc-950 shadow-xl transition hover:bg-amber-400 active:scale-95"
        >
          <Camera className="h-6 w-6" />
          <span>Fotoğraf Çek</span>
        </button>
      </div>
    </div>
  );
}
