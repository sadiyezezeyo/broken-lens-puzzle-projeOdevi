import {
  Backpack,
  Camera,
  Eye,
  Focus,
  LogOut,
  Map as MapIcon,
  RotateCw,
  Settings,
  Sparkles,
  Zap,
  ZoomIn,
} from 'lucide-react';
import type { CameraAbility, MapDto } from '../api/client';
import { MobileJoystick } from './MobileJoystick';

interface HudOverlayProps {
  map: MapDto;
  activeAbility: CameraAbility;
  unlockedAbilities: CameraAbility[];
  onSelectAbility: (ability: CameraAbility) => void;
  onCapture: () => void;
  onBackToMaps: () => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  onOpenCollectibles: () => void;
  onToggleLandscape: () => void;
  onJoystickChange: (vec: { x: number; y: number }) => void;
  nodeName: string;
  hudScale: number;
  collectibleNotice: string | null;
  collectibleCountText: string;
  partCollected: boolean;
}

const ABILITIES: { id: CameraAbility; label: string; icon: typeof Camera }[] = [
  { id: 1, label: 'Odak', icon: Focus },
  { id: 2, label: 'Zoom', icon: ZoomIn },
  { id: 3, label: 'Flaş', icon: Zap },
  { id: 4, label: 'X-Ray', icon: Eye },
  { id: 5, label: 'Pozlama', icon: Sparkles },
];

export function HudOverlay({
  map,
  activeAbility,
  unlockedAbilities,
  onSelectAbility,
  onCapture,
  onBackToMaps,
  onLogout,
  onOpenSettings,
  onOpenCollectibles,
  onToggleLandscape,
  onJoystickChange,
  nodeName,
  hudScale,
  collectibleNotice,
  collectibleCountText,
  partCollected,
}: HudOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto max-w-xs rounded-2xl border border-white/15 bg-slate-900/75 px-3.5 py-2.5 text-slate-100 backdrop-blur-md shadow-xl sm:max-w-sm">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
              Bölüm {map.orderIndex}
            </span>
            <span className="text-[11px] text-slate-400">{nodeName}</span>
          </div>
          <h2 className="mt-1 text-xs font-bold sm:text-sm">{map.name}</h2>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-300">{map.description}</p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
          <button
            onClick={onOpenCollectibles}
            className="flex items-center gap-1 rounded-xl border border-amber-300/30 bg-slate-900/80 px-2.5 py-2 text-xs font-semibold text-amber-200 backdrop-blur-md hover:bg-slate-800"
            title="Koleksiyon Çantası"
          >
            <Backpack className="h-4 w-4" />
            <span className="hidden sm:inline">{collectibleCountText}</span>
          </button>
          <button
            onClick={onToggleLandscape}
            className="flex items-center gap-1 rounded-xl border border-sky-400/30 bg-slate-900/80 p-2 text-sky-200 backdrop-blur-md hover:bg-slate-800 sm:hidden"
            title="Ekranı Döndür"
          >
            <RotateCw className="h-4 w-4" />
          </button>
          <button
            onClick={onOpenSettings}
            className="rounded-xl border border-white/15 bg-slate-900/80 p-2 text-slate-200 backdrop-blur-md hover:bg-slate-800"
            title="Ayarlar"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            onClick={onBackToMaps}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold backdrop-blur-md transition ${
              partCollected
                ? 'border-emerald-300 bg-emerald-500 text-slate-950 shadow-lg hover:bg-emerald-400'
                : 'border-white/15 bg-slate-900/80 text-slate-100 hover:bg-slate-800'
            }`}
          >
            <MapIcon className="h-4 w-4" />
            <span>{partCollected ? 'Parça Alındı ✓ · Haritadan Çık' : 'Harita'}</span>
          </button>
          <button
            onClick={onLogout}
            className="rounded-xl border border-rose-400/30 bg-rose-500/20 p-2 text-rose-200 backdrop-blur-md hover:bg-rose-500/30"
            title="Çıkış Yap"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Collectible Notification Toast */}
      {collectibleNotice && (
        <div className="mx-auto rounded-2xl border border-amber-300/50 bg-slate-900/90 px-4 py-2 text-center text-xs font-bold text-amber-200 shadow-xl backdrop-blur-md">
          ✨ {collectibleNotice}
        </div>
      )}

      {/* Center Viewfinder Reticle */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div
          className={`relative transition-all duration-200 ${
            activeAbility === 2
              ? 'h-48 w-48 sm:h-60 sm:w-60'
              : activeAbility === 4
                ? 'h-40 w-40 sm:h-52 sm:w-52'
                : 'h-32 w-32 sm:h-40 sm:w-40'
          }`}
        >
          <div className="absolute left-0 top-0 h-5 w-5 rounded-tl-md border-l-2 border-t-2 border-white/80" />
          <div className="absolute right-0 top-0 h-5 w-5 rounded-tr-md border-r-2 border-t-2 border-white/80" />
          <div className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-white/80" />
          <div className="absolute bottom-0 right-0 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-white/80" />
          <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 shadow" />
        </div>
      </div>

      {/* Bottom Controls: Mobile/Touch Joystick (left) + Abilities & Shutter (center) */}
      {(() => {
        const isTouch =
          typeof window !== 'undefined' &&
          (window.matchMedia?.('(pointer: coarse)').matches ||
            'ontouchstart' in window ||
            navigator.maxTouchPoints > 0);
        return (
          <div className="flex items-end justify-between gap-2 pb-1">
            <div className={`pointer-events-auto shrink-0 ${isTouch ? 'block' : 'lg:hidden'}`}>
              <MobileJoystick onChange={onJoystickChange} scale={hudScale * 0.85} />
            </div>
            <div className={`text-[11px] text-slate-300/80 ${isTouch ? 'hidden' : 'hidden lg:block'}`}>
              <span className="rounded-lg border border-white/10 bg-slate-900/65 px-2.5 py-1 backdrop-blur-sm">
                WASD: Yürü · Sürükle: Etrafa Bak
              </span>
            </div>

            <div
              style={{ transform: `scale(${hudScale})`, transformOrigin: 'bottom center' }}
              className="pointer-events-auto flex flex-1 flex-col items-center gap-1.5"
            >
              <div className="flex flex-wrap justify-center gap-1 rounded-2xl border border-white/15 bg-slate-900/80 p-1 backdrop-blur-md">
                {ABILITIES.map(({ id, label, icon: Icon }) => {
                  const unlocked = unlockedAbilities.includes(id);
                  const active = activeAbility === id;
                  return (
                    <button
                      key={id}
                      disabled={!unlocked}
                      onClick={() => onSelectAbility(id)}
                      className={`flex items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-bold transition sm:px-2.5 sm:py-1.5 ${
                        active
                          ? 'bg-amber-400 text-slate-950 shadow'
                          : unlocked
                            ? 'text-slate-200 hover:bg-white/10'
                            : 'cursor-not-allowed text-slate-600'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={onCapture}
                className="flex items-center gap-1.5 rounded-full border border-amber-200/40 bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow-xl transition active:scale-95 hover:bg-amber-300 sm:px-6 sm:py-2.5 sm:text-sm"
              >
                <Camera className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Fotoğraf Çek
              </button>
            </div>

            <div className={`shrink-0 ${isTouch ? 'w-10 sm:w-16' : 'hidden w-24 lg:block'}`} />
          </div>
        );
      })()}
    </div>
  );
}
