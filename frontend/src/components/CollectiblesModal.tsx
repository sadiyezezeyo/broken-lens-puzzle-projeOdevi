import { X, Sparkles, Lock } from 'lucide-react';
import type { CollectibleItemDto } from '../api/client';

interface CollectiblesModalProps {
  items: CollectibleItemDto[];
  onClose: () => void;
}

const ICON_EMOJI: Record<string, string> = {
  crystal: '💎',
  mushroom: '🍄',
  compass: '🧭',
  cat: '🐱',
  key: '🗝️',
  shell: '🐚',
  lantern: '🏮',
  gear: '⚙️',
  pearl: '🫧',
  star: '🌟',
};

export function CollectiblesModal({ items, onClose }: CollectiblesModalProps) {
  const foundCount = items.filter((i) => i.isFound).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-y-auto rounded-3xl border border-white/15 bg-slate-900/95 p-5 text-slate-100 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="h-5 w-5 text-amber-300" /> Koleksiyon Çantam
            </h2>
            <p className="text-xs text-slate-400">
              Haritaların gizli köşelerinde bulunan nadir hatıralar ({foundCount} / {items.length})
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-3.5 transition ${
                item.isFound
                  ? 'border-amber-400/40 bg-amber-400/10'
                  : 'border-white/10 bg-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950/60 text-xl">
                  {item.isFound ? ICON_EMOJI[item.iconKey] ?? '✨' : <Lock className="h-4 w-4 text-slate-500" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold">
                      {item.isFound ? item.name : 'Gizli Koleksiyon'}
                    </h3>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    {item.isFound ? item.description : `${item.mapName} haritasında gizli.`}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
