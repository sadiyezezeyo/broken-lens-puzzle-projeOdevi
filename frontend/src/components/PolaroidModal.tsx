import { CheckCircle2, X, RefreshCw } from 'lucide-react';

interface PolaroidModalProps {
  imageDataUrl: string;
  detected: boolean;
  reason: string;
  partName: string;
  onCollect: () => void;
  onClose: () => void;
}

export function PolaroidModal({
  imageDataUrl,
  detected,
  reason,
  partName,
  onCollect,
  onClose,
}: PolaroidModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-xl bg-zinc-100 p-4 text-zinc-900 shadow-2xl">
        <div className="relative aspect-square w-full overflow-hidden rounded border border-zinc-300 bg-zinc-900">
          <img src={imageDataUrl} alt="Polaroid" className="h-full w-full object-cover" />
          {detected && (
            <div className="absolute inset-0 flex items-center justify-center bg-emerald-500/15 ring-4 ring-inset ring-emerald-400">
              <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow">
                {partName} TESPİT EDİLDİ
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 space-y-3">
          <p className={`text-sm font-medium ${detected ? 'text-emerald-700' : 'text-rose-600'}`}>
            {reason}
          </p>

          <div className="flex gap-2">
            {detected ? (
              <button
                onClick={onCollect}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
              >
                <CheckCircle2 className="h-5 w-5" />
                Parçayı Topla
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 font-semibold text-white transition hover:bg-zinc-700"
              >
                <RefreshCw className="h-4 w-4" />
                Tekrar Dene
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Kapat"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-300 text-zinc-600 hover:bg-zinc-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
