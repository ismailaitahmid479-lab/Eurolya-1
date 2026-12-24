import { useRef, useState } from 'react';
import { Check, Pause, Play, Plus, Volume2, VolumeX } from 'lucide-react';
import { EurolyaProduct, formatPrice } from '../data/eurolyaData';

const VIDEO_SRC =
  '/assets/aistudio/Des_aisselles_plus_uniformes__semaine_apr_s_semaine_720p_caption_2594b30d.mp4';

interface VideoShowcaseProps {
  product: EurolyaProduct | undefined;
  onSelectProduct: (product: EurolyaProduct) => void;
  onAddToCart: (product: EurolyaProduct) => void;
}

export function VideoShowcase({
  product,
  onSelectProduct,
  onAddToCart,
}: VideoShowcaseProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const toggleMute = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || !el.duration) return;
    setProgress((el.currentTime / el.duration) * 100);
  };

  const handleSeek = (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const el = videoRef.current;
    if (!el || !el.duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    el.currentTime = ratio * el.duration;
    setProgress(ratio * 100);
  };

  const handleAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section
      id="video"
      className="py-16 lg:py-24 bg-[#F8ECEF] border-t border-[#EBDCD9] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#8E3B56]">
                فيديو تطبيقي · <span dir="ltr">celimax</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.2] font-bold text-[#24161A] max-w-xl">
                بشرة أكثر تجانساً وإشراقة خلال 5 أسابيع
              </h2>
              <p className="text-base leading-relaxed text-[#4C363C] max-w-[56ch]">
                تابعي النتيجة أسبوعاً بعد أسبوع مع كريم{' '}
                <span dir="ltr" className="font-medium text-[#24161A]">
                  celimax
                </span>{' '}
                المرطب والمفتّح للبشرة، الغني بـ 5% نياسيناميد و5% حمض الترانيكساميك لتفتيح
                المناطق الداكنة وتنعيم الملمس بخطوة يومية لطيفة.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 py-5 border-y border-[#E6CBD2] max-w-lg">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#8E3B56]">الأسبوع 1</p>
                <p className="text-xs leading-relaxed text-[#6E545A]">
                  ترطيب وتهدئة ملمس البشرة منذ البداية
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#8E3B56]">الأسبوع 3</p>
                <p className="text-xs leading-relaxed text-[#6E545A]">
                  مظهر أنعم وتخفيف تدريجي للمناطق الداكنة
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#8E3B56]">الأسبوع 5</p>
                <p className="text-xs leading-relaxed text-[#6E545A]">
                  لون أكثر تجانساً وإشراقة واضحة
                </p>
              </div>
            </div>

            <p className="text-xs text-[#6E545A] tabular-nums">
              <span dir="ltr" className="inline-block font-medium text-[#24161A]">
                {product.brand} · {product.volume}
              </span>{' '}
              · {formatPrice(product.price)} · الدفع عند الاستلام
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md shadow-sm transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8E3B56]"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>تمت الإضافة إلى السلة</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>أضيفي الكريم للسلة · {formatPrice(product.price)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#24161A] bg-white hover:bg-[#FCF7F6] border border-[#E6CBD2] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56]"
              >
                <span>عرض تفاصيل المنتج</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div
              dir="ltr"
              onClick={togglePlay}
              className="group relative w-full max-w-[300px] sm:max-w-[320px] aspect-[9/16] rounded-xl overflow-hidden bg-[#24161A] border border-[#E6CBD2] shadow-[0_18px_42px_-16px_rgba(114,45,68,0.28)] cursor-pointer select-none"
            >
              <video
                ref={videoRef}
                src={VIDEO_SRC}
                playsInline
                preload="metadata"
                aria-label="فيديو تطبيقي لنتائج كريم celimax خلال 5 أسابيع"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  setProgress(100);
                }}
                onTimeUpdate={handleTimeUpdate}
                className="w-full h-full object-cover"
              />

              {/* Top minimal controls */}
              <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between pointer-events-none">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  aria-label={isPlaying ? 'إيقاف الفيديو مؤقتاً' : 'تشغيل الفيديو'}
                  className="pointer-events-auto p-2 rounded-md bg-[#24161A]/65 hover:bg-[#24161A]/85 text-white backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
                  className="pointer-events-auto p-2 rounded-md bg-[#24161A]/65 hover:bg-[#24161A]/85 text-white backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Center play overlay while paused */}
              {!isPlaying && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-t from-[#24161A]/55 via-[#24161A]/15 to-transparent pointer-events-none">
                  <span className="w-16 h-16 rounded-full bg-white/95 text-[#8E3B56] shadow-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                  <span
                    dir="rtl"
                    className="mt-3 text-xs font-semibold text-white tracking-wide"
                  >
                    شاهدي النتيجة بالفيديو
                  </span>
                </div>
              )}

              {/* Branded EUROLYA corner plate covering the generator watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-2 bottom-4 z-20 w-[38%] h-[15%] min-w-[110px] min-h-[68px] rounded-lg bg-[#24161A] border border-white/15 shadow-lg flex flex-col items-center justify-center px-2 text-center"
              >
                <span className="font-serif text-sm font-semibold tracking-[0.14em] text-[#FCF7F6] leading-none">
                  EUROLYA.
                </span>
                <span dir="rtl" className="mt-1 text-[10px] text-[#EBC4CF] leading-none">
                  عناية أصلية
                </span>
              </div>

              {/* Slim interactive progress bar at the bottom edge */}
              <div
                onClick={handleSeek}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                aria-label="تقدّم الفيديو"
                className="absolute bottom-0 inset-x-0 z-30 h-2 bg-[#24161A]/50 flex items-end cursor-pointer"
              >
                <div
                  className="h-1 bg-[#EBC4CF] transition-[width] duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
