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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-2xl border-4 border-black bg-amber-50 p-3 text-zinc-950 shadow-[6px_6px_0px_#000] sm:p-4">
        <div className="relative aspect-square max-h-[46vh] w-full overflow-hidden rounded-xl border-4 border-black bg-zinc-900">
          <img src={imageDataUrl} alt="Polaroid" className="h-full w-full object-cover" />
          <div
            className={`absolute right-2 top-2 rotate-3 rounded border-2 border-black px-2.5 py-0.5 text-xs font-black tracking-wider shadow-[2px_2px_0px_#000] ${
              detected ? 'bg-emerald-400 text-zinc-950' : 'bg-rose-500 text-white'
            }`}
          >
            {detected ? `YAKALANDI! ${partName}` : 'KAÇIRDIN!'}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-xl border-2 border-black bg-white p-2.5">
            <p className={`text-sm font-bold ${detected ? 'text-emerald-700' : 'text-rose-600'}`}>
              {reason}
            </p>
          </div>

          <div className="flex gap-2">
            {detected ? (
              <button
                onClick={onCollect}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-3 border-black bg-emerald-400 px-4 py-2 font-black text-zinc-950 shadow-[3px_3px_0px_#000] transition hover:bg-emerald-300 active:translate-x-[1px] active:translate-y-[1px]"
              >
                <CheckCircle2 className="h-5 w-5" />
                Parçayı Topla
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-3 border-black bg-amber-400 px-4 py-2 font-black text-zinc-950 shadow-[3px_3px_0px_#000] transition hover:bg-amber-300"
              >
                <RefreshCw className="h-4 w-4" />
                Tekrar Dene
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Kapat"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-3 border-black bg-white text-zinc-950 shadow-[3px_3px_0px_#000] hover:bg-zinc-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
