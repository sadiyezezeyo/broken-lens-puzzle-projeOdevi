import { X, Volume2, Music, Eye, Sliders, RotateCw } from 'lucide-react';

export interface GameSettings {
  musicEnabled: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  sfxVolume: number;
  fov: number;
  hudScale: number;
}

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
  onToggleLandscape?: () => void;
}

export function SettingsModal({ settings, onChange, onClose, onToggleLandscape }: SettingsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/15 bg-slate-900/95 p-6 text-slate-100 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
              <Sliders className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold tracking-tight">Oyun Ayarları</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Music */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Music className="h-4 w-4 text-purple-300" /> Arka Plan Müziği
              </span>
              <button
                onClick={() => onChange({ ...settings, musicEnabled: !settings.musicEnabled })}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  settings.musicEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {settings.musicEnabled ? 'Açık' : 'Kapalı'}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) => onChange({ ...settings, musicVolume: parseFloat(e.target.value) })}
              className="w-full accent-purple-400"
            />
          </div>

          {/* SFX */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Volume2 className="h-4 w-4 text-amber-300" /> Ses Efektleri
              </span>
              <button
                onClick={() => onChange({ ...settings, sfxEnabled: !settings.sfxEnabled })}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  settings.sfxEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {settings.sfxEnabled ? 'Açık' : 'Kapalı'}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) => onChange({ ...settings, sfxVolume: parseFloat(e.target.value) })}
              className="w-full accent-amber-400"
            />
          </div>

          {/* FOV */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-sm font-semibold">
              <span className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-sky-300" /> Görüş Açısı (FOV)
              </span>
              <span className="text-xs text-sky-300">{settings.fov}°</span>
            </div>
            <input
              type="range"
              min={55}
              max={95}
              step={1}
              value={settings.fov}
              onChange={(e) => onChange({ ...settings, fov: parseInt(e.target.value, 10) })}
              className="w-full accent-sky-400"
            />
          </div>

          {/* Button / HUD Scale */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-sm font-semibold">
              <span>Buton & Arayüz Boyutu</span>
              <span className="text-xs text-emerald-300">{Math.round(settings.hudScale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.8}
              max={1.3}
              step={0.05}
              value={settings.hudScale}
              onChange={(e) => onChange({ ...settings, hudScale: parseFloat(e.target.value) })}
              className="w-full accent-emerald-400"
            />
          </div>

          {onToggleLandscape && (
            <button
              onClick={onToggleLandscape}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-400/30 bg-sky-500/15 py-2.5 text-sm font-semibold text-sky-200 hover:bg-sky-500/25 sm:hidden"
            >
              <RotateCw className="h-4 w-4" /> Ekranı Yatay Döndür / Tam Ekran
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
