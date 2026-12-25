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
  5: { label: 'Pozlama', icon: Compass },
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
      {/* Üst Görev Kutusu & Menü Butonları */}
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto max-w-[260px] rounded-xl border-4 border-black bg-amber-50 px-3.5 py-2.5 text-zinc-950 shadow-[4px_4px_0px_#000] sm:max-w-xs">
          <div className="inline-block rounded border-2 border-black bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
            BÖLÜM {currentMap.orderIndex}
          </div>
          <div className="mt-1 text-xs font-black uppercase tracking-tight sm:text-sm">
            {currentMap.name}
          </div>
          <p className="mt-0.5 text-[11px] font-medium leading-snug text-zinc-700 sm:text-xs">
            {currentMap.description}
          </p>
          <div className="mt-1.5 text-[11px] font-bold text-zinc-600">
            Konum: <span className="font-black text-zinc-950">{currentNodeName}</span>
          </div>
        </div>

        <div className="pointer-events-auto flex gap-2">
          <button
            onClick={onOpenMapMenu}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border-3 border-black bg-amber-50 px-3 text-xs font-black text-zinc-950 shadow-[3px_3px_0px_#000] transition hover:bg-amber-200 active:translate-x-[1px] active:translate-y-[1px]"
          >
            <MapIcon className="h-4 w-4 text-orange-600" />
            <span className="hidden sm:inline">Haritalar</span>
          </button>
          <button
            onClick={onLogout}
            aria-label="Çıkış Yap"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-3 border-black bg-rose-500 text-white shadow-[3px_3px_0px_#000] transition hover:bg-rose-400 active:translate-x-[1px] active:translate-y-[1px]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Merkez Çizgi Roman Vizör Nişangahı */}
      <div className="flex items-center justify-center">
        <div className="relative h-24 w-24 sm:h-32 sm:w-32">
          <div className="absolute left-0 top-0 h-5 w-5 border-l-4 border-t-4 border-black drop-shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
          <div className="absolute right-0 top-0 h-5 w-5 border-r-4 border-t-4 border-black drop-shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
          <div className="absolute bottom-0 left-0 h-5 w-5 border-b-4 border-l-4 border-black drop-shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
          <div className="absolute bottom-0 right-0 h-5 w-5 border-b-4 border-r-4 border-black drop-shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
          <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-amber-400" />
        </div>
      </div>

      {/* Alt Yetenek Çubuğu & Deklanşör */}
      <div className="flex flex-col items-center gap-2.5">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border-4 border-black bg-amber-50 p-1.5 shadow-[4px_4px_0px_#000] sm:gap-2 sm:p-2">
          {([1, 2, 3, 4, 5] as CameraAbility[]).map((ab) => {
            const unlocked = unlockedAbilities.includes(ab);
            const active = activeAbility === ab;
            const Icon = ABILITY_META[ab].icon;
            return (
              <button
                key={ab}
                disabled={!unlocked}
                onClick={() => onSelectAbility(ab)}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-black transition sm:px-3 ${
                  active
                    ? 'border-black bg-amber-400 text-zinc-950 shadow-[2px_2px_0px_#000]'
                    : unlocked
                      ? 'border-black bg-white text-zinc-900 hover:bg-amber-100'
                      : 'cursor-not-allowed border-zinc-300 bg-zinc-200 text-zinc-400'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{ABILITY_META[ab].label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onCapture}
          className="pointer-events-auto flex min-h-[52px] items-center justify-center gap-2 rounded-full border-4 border-black bg-amber-400 px-6 py-2.5 text-sm font-black uppercase tracking-wide text-zinc-950 shadow-[4px_4px_0px_#000] transition hover:bg-amber-300 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#000]"
        >
          <Camera className="h-5 w-5" />
          <span>KLİK! Fotoğraf Çek</span>
        </button>
      </div>
    </div>
  );
}
