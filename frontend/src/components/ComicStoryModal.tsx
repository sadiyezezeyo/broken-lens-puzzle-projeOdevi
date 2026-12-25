import { useState } from 'react';
import { ChevronRight, SkipForward, Camera, RotateCcw, Home } from 'lucide-react';
import { playShutterSound } from '../utils/soundEffects';

interface ComicStoryModalProps {
  mode: 'intro' | 'finale';
  onFinish: () => void;
  onResetGame?: () => void;
}

interface ComicPanelData {
  image: string;
  narrator: string;
  sfx?: string;
  sfxClass?: string;
  spanClass: string;
}

const INTRO_PANELS: ComicPanelData[] = [
  {
    image: '/comic/intro-1.jpg',
    narrator: 'O sabah fotoğrafçı, yeni kareler yakalamak umuduyla evinden ayrıldı...',
    spanClass: 'sm:col-span-7',
  },
  {
    image: '/comic/intro-2.jpg',
    narrator: 'Kalabalık caddede yaşanan ani çarpışma, kameranın beş parçaya ayrılmasına neden oldu.',
    sfx: 'ÇAT! GÜM!',
    sfxClass: 'right-3 top-3 rotate-6 bg-rose-500 text-yellow-200',
    spanClass: 'sm:col-span-5',
  },
  {
    image: '/comic/intro-3.jpg',
    narrator: 'Dağılan parçaları toplamak için eğildiğinde başı döndü ve gözleri karardı.',
    sfx: 'VİZZZ...',
    sfxClass: 'left-3 top-3 -rotate-6 bg-purple-600 text-white',
    spanClass: 'sm:col-span-5',
  },
  {
    image: '/comic/intro-4.jpg',
    narrator: 'Gözlerini açtığında kendini gizemli bir ormanda, kayıp parçaların izinde buldu.',
    spanClass: 'sm:col-span-7',
  },
];

const FINALE_PANELS: ComicPanelData[] = [
  {
    image: '/comic/finale-1.jpg',
    narrator: 'Beş haritadaki tüm parçalar toplandı; eski kamera eskisinden bile güçlü bir şekilde onarıldı.',
    sfx: 'PARIL!',
    sfxClass: 'right-3 top-3 rotate-6 bg-amber-400 text-zinc-950',
    spanClass: 'sm:col-span-7',
  },
  {
    image: '/comic/finale-2.jpg',
    narrator: 'Fotoğrafçı ayağa kalkıp gün batımının ve sahilin büyüleyici manzaralarını kareledi.',
    sfx: 'KLİK!',
    sfxClass: 'left-3 top-3 -rotate-6 bg-sky-400 text-zinc-950',
    spanClass: 'sm:col-span-5',
  },
  {
    image: '/comic/finale-3.jpg',
    narrator: 'Uzun yolculuğun ardından, akşam ışıklarıyla parlayan sıcak evinin önüne geri döndü.',
    spanClass: 'sm:col-span-5',
  },
  {
    image: '/comic/finale-4.jpg',
    narrator: 'Son bir hatıra karesi çekerek bu unutulmaz macerayı tamamlamaya hazırdı.',
    sfx: 'KLİK!',
    sfxClass: 'right-3 top-3 rotate-6 bg-emerald-400 text-zinc-950',
    spanClass: 'sm:col-span-7',
  },
];

export function ComicStoryModal({ mode, onFinish, onResetGame }: ComicStoryModalProps) {
  const panels = mode === 'intro' ? INTRO_PANELS : FINALE_PANELS;
  const [unlockedStep, setUnlockedStep] = useState(0);
  const [flash, setFlash] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);

  const isLast = unlockedStep === panels.length - 1;

  const handleNext = () => {
    if (!isLast) {
      setUnlockedStep((s) => s + 1);
      return;
    }

    if (mode === 'intro') {
      onFinish();
    } else {
      playShutterSound();
      setFlash(true);
      setTimeout(() => {
        setFlash(false);
        setShowCongrats(true);
      }, 280);
    }
  };

  if (showCongrats) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
        <div className="w-full max-w-md rounded-2xl border-4 border-zinc-950 bg-amber-50 p-6 text-zinc-900 shadow-2xl">
          <div className="aspect-video w-full overflow-hidden rounded-xl border-4 border-zinc-950">
            <img
              src="/comic/finale-4.jpg"
              alt="Evin Hatıra Fotoğrafı"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mt-4 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
              <Camera className="h-3.5 w-3.5" />
              HATIRA FOTOĞRAFI ÇEKİLDİ
            </div>
            <h2 className="mt-3 text-2xl font-black text-zinc-950">
              Tebrikler! Kameranı Tamir Ettin!
            </h2>
            <p className="mt-1.5 text-sm text-zinc-700">
              5 haritadaki tüm parçaları buldun, kameranı onardın ve evinin fotoğrafıyla macerayı tamamladın.
            </p>
          </div>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              onClick={onFinish}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-zinc-950 bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-zinc-950 hover:bg-amber-300"
            >
              <Home className="h-4 w-4" />
              Harita Seçimine Dön
            </button>
            {onResetGame && (
              <button
                onClick={onResetGame}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-zinc-950 bg-zinc-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
                Baştan Oyna
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-5">
      {flash && <div className="pointer-events-none fixed inset-0 z-[60] bg-white" />}

      {/* Çizgi Roman Sayfası */}
      <div
        className="w-full max-w-4xl rounded-xl border-4 border-zinc-950 bg-white p-3 text-zinc-950 shadow-2xl sm:p-4"
        style={{
          backgroundImage: 'radial-gradient(rgba(9,9,11,0.08) 1px, transparent 1px)',
          backgroundSize: '10px 10px',
        }}
      >
        <div className="mb-2.5 flex items-center justify-between border-b-4 border-zinc-950 pb-2">
          <span className="rounded border-2 border-zinc-950 bg-amber-300 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider">
            {mode === 'intro' ? 'ÖN HİKÂYE — KIRIK KAMERA' : 'FİNAL — EVE DÖNÜŞ'}
          </span>
          <span className="text-xs font-extrabold text-zinc-700">
            Panel {unlockedStep + 1} / {panels.length}
          </span>
        </div>

        {/* Sonic Tarzı Çoklu Asimetrik Panel Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          {panels.map((panel, idx) => {
            const isUnlocked = idx <= unlockedStep;
            const isCurrent = idx === unlockedStep;
            return (
              <div
                key={panel.image}
                className={`relative h-44 overflow-hidden border-4 border-zinc-950 bg-zinc-900 transition-all duration-300 sm:h-52 ${panel.spanClass} ${
                  isCurrent
                    ? 'ring-4 ring-amber-400'
                    : isUnlocked
                      ? 'opacity-95'
                      : 'opacity-25 grayscale'
                }`}
              >
                <img
                  src={panel.image}
                  alt={`Panel ${idx + 1}`}
                  className="h-full w-full object-cover"
                />

                {/* Çizgi Roman SFX Efekti */}
                {isUnlocked && panel.sfx && (
                  <span
                    className={`absolute border-2 border-zinc-950 px-2 py-0.5 text-xs font-black tracking-wider shadow-md ${panel.sfxClass}`}
                  >
                    {panel.sfx}
                  </span>
                )}

                {/* 3. Şahıs Anlatıcı Kutusu */}
                {isUnlocked ? (
                  <div className="absolute bottom-2 left-2 right-2 border-2 border-zinc-950 bg-amber-100/95 px-2.5 py-1.5 shadow">
                    <p className="text-[11px] font-bold leading-snug text-zinc-950 sm:text-xs">
                      {panel.narrator}
                    </p>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/60">
                    <span className="rounded border-2 border-white/40 px-2.5 py-1 text-xs font-black tracking-widest text-white/70">
                      PANEL {idx + 1}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sağ Alt Kontroller */}
        <div className="mt-3.5 flex items-center justify-end gap-2.5">
          <button
            onClick={onFinish}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border-2 border-zinc-950 bg-zinc-200 px-4 py-2 text-sm font-bold text-zinc-800 hover:bg-zinc-300"
          >
            <SkipForward className="h-4 w-4" />
            Atla
          </button>
          <button
            onClick={handleNext}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border-2 border-zinc-950 bg-amber-400 px-5 py-2 text-sm font-black text-zinc-950 shadow-md hover:bg-amber-300 active:scale-95"
          >
            {isLast ? (
              mode === 'intro' ? (
                <>
                  <span>Oyunu Başlat</span>
                  <ChevronRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  <Camera className="h-4 w-4" />
                  <span>Evinin Fotoğrafını Çek &amp; Bitir</span>
                </>
              )
            ) : (
              <>
                <span>Sonraki</span>
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
