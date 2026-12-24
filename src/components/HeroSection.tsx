import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { EurolyaProduct, formatPrice } from '../data/eurolyaData';

interface HeroSectionProps {
  products: EurolyaProduct[];
  onSelectProduct: (product: EurolyaProduct) => void;
}

interface HeroSlide {
  id: string;
  productId: string;
  image: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  alt: string;
}

const SLIDE_DURATION_MS = 5500;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'creme-studio',
    productId: 'creme-eclat',
    image: '/src/assets/images/hero_banner_creme_1797898723004.jpg',
    eyebrow: 'عناية يومية بسيطة · 6 مستحضرات أصلية',
    headline: 'عناية أساسية، دون أي تنازلات.',
    subtitle:
      'تركيبات واضحة، أحجام حقيقية وأسعار مناسبة لبشرة ناعمة ومشرقة كل يوم في المغرب.',
    alt: 'كريم celimax المرطب والمفتّح للبشرة على حجر الترافرتين في ضوء الصباح',
  },
  {
    id: 'creme-daily',
    productId: 'creme-eclat',
    image: '/src/assets/images/hero_banner_creme_daily_1798135444412.jpg',
    eyebrow: 'روتين الصباح والمساء · قوام لطيف',
    headline: 'ترطيب يومي يمنحك بشرة صافية.',
    subtitle:
      'ضعيه كآخر خطوة في روتينك الصباحي والمسائي، أو بطبقة أغنى ليلاً لإشراقة ناعمة ومتجانسة.',
    alt: 'تطبيق كريم celimax المرطب والمفتّح للبشرة وقوامه الكريمي الناعم',
  },
  {
    id: 'creme-glow',
    productId: 'creme-eclat',
    image: '/src/assets/images/hero_banner_creme_glow_1798135448812.jpg',
    eyebrow: 'تفتيح وتوحيد اللون · نياسيناميد 5%',
    headline: 'استيقظي على بشرة أكثر إشراقة.',
    subtitle:
      'تركيبة فعّالة بـ 5% نياسيناميد و5% حمض الترانيكساميك للتخفيف من البقع وتنعيم ملمس المسام.',
    alt: 'بشرة مشرقة وناعمة مع كريم celimax لتفتيح البشرة وتوحيد لونها',
  },
  {
    id: 'masque-night',
    productId: 'masque-collagene',
    image: '/src/assets/images/hero_banner_masque_1797898724060.jpg',
    eyebrow: 'روتين ليلي · كولاجين وسيراميد NP',
    headline: 'إشراقة واضحة منذ الصباح الأول.',
    subtitle:
      'طبقة خفيفة طوال الليل لتنعيم البشرة وترطيبها بعمق ومنحها ملمساً مشرقاً عند الاستيقاظ.',
    alt: 'ماسك الكولاجين الليلي medicube مع فرشاة السيليكون على رخام عاجي',
  },
  {
    id: 'baume-pdrn',
    productId: 'baume-pdrn',
    image: '/src/assets/images/hero_banner_baume_1797898723773.jpg',
    eyebrow: 'لمسة يومية عملية · 5% فوليوفيلين',
    headline: 'ترطيب وامتلاء في خطوة واحدة.',
    subtitle:
      'مناسب لمحيط العين والوجنتين والرقبة والشفاه لإشراقة ناعمة وطبيعية في أي وقت.',
    alt: 'بلسم الكولاجين الوردي PDRN من medicube على حجر طبيعي مشمس',
  },
];

export function HeroSection({
  products,
  onSelectProduct,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeSlide = HERO_SLIDES[activeIndex];
  const activeProduct =
    products.find((item) => item.id === activeSlide.productId) ?? products[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      id="top"
      className="border-b border-[#EBDCD9] bg-[#FCF7F6]"
    >
      {/* Keep visual banner stage LTR so text sits over the calm left space and products stay vivid on the right */}
      <div
        dir="ltr"
        className="relative w-full overflow-hidden bg-[#F1E3E0]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/8] lg:aspect-auto lg:h-[600px] overflow-hidden">
          {HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            const hasError = failedSlides[slide.id];
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
                }`}
              >
                {!hasError ? (
                  <img
                    key={`${slide.id}-${isActive ? 'active' : 'idle'}`}
                    src={slide.image}
                    alt={slide.alt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))
                    }
                    className={`w-full h-full object-cover object-right lg:object-[72%_center] contrast-[1.04] saturate-[1.08] ${
                      isActive && !isPaused ? 'animate-hero-kenburns' : ''
                    }`}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#F1E3E0] to-[#DFC9C5]" />
                )}
              </div>
            );
          })}

          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-0 w-[48%] z-10 bg-gradient-to-r from-[#FCF7F6]/90 via-[#FCF7F6]/55 to-transparent pointer-events-none"
          />

          <div className="absolute inset-y-0 right-4 z-30 flex items-center pointer-events-none">
            <button
              type="button"
              onClick={handleNext}
              aria-label="الصورة التالية"
              className="pointer-events-auto p-2.5 rounded-full bg-white/90 hover:bg-white text-[#24161A] border border-[#EBDCD9] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56]"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="absolute inset-y-0 left-4 z-30 flex lg:hidden items-center pointer-events-none">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="الصورة السابقة"
              className="pointer-events-auto p-2.5 rounded-full bg-white/90 hover:bg-white text-[#24161A] border border-[#EBDCD9] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56]"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="hidden lg:flex relative z-20 h-full max-w-7xl mx-auto px-8 flex-col justify-between py-12">
            <div dir="rtl" className="my-auto max-w-[440px] space-y-5 text-right">
              <p className="text-xs font-semibold tracking-wide text-[#8E3B56]">
                {activeSlide.eyebrow}
              </p>

              <h1 className="font-serif text-[clamp(2.8rem,4.3vw,4rem)] leading-[1.2] font-bold text-[#24161A]">
                {activeSlide.headline}
              </h1>

              <p className="text-base leading-relaxed text-[#4C363C]">
                {activeSlide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8E3B56]"
                >
                  <span>اكتشفي المجموعة</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </a>

                {activeProduct && (
                  <button
                    type="button"
                    onClick={() => onSelectProduct(activeProduct)}
                    className="inline-flex items-center gap-2 px-4 py-3.5 text-sm font-medium text-[#24161A] bg-white/90 hover:bg-white border border-[#24161A]/15 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>عرض المنتج</span>
                    <span className="font-semibold tabular-nums text-[#8E3B56]">
                      {formatPrice(activeProduct.price)}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="الصورة السابقة"
                className="p-2 rounded-full bg-white/85 hover:bg-white text-[#24161A] border border-[#24161A]/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56]"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-3" role="tablist" aria-label="صور العرض">
                {HERO_SLIDES.map((slide, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`عرض المنتج ${index + 1}`}
                      onClick={() => setActiveIndex(index)}
                      className="group py-1.5 flex flex-col items-start gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56] rounded-sm"
                    >
                      <span
                        className={`text-[11px] font-semibold tabular-nums transition-colors ${
                          isActive ? 'text-[#24161A]' : 'text-[#6E545A]/80 group-hover:text-[#24161A]'
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <span className="relative block w-9 h-[3px] bg-[#24161A]/20 overflow-hidden rounded-full">
                        {isActive && (
                          <span
                            key={`progress-d-${activeIndex}-${isPaused ? 'paused' : 'run'}`}
                            className={`absolute inset-0 bg-[#8E3B56] ${
                              isPaused ? 'scale-x-100' : 'animate-hero-progress'
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'تشغيل العرض التلقائي' : 'إيقاف العرض التلقائي'}
                className="p-2 rounded-full bg-white/85 hover:bg-white text-[#24161A] border border-[#24161A]/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56]"
              >
                {isPaused ? (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              {activeProduct && (
                <button
                  type="button"
                  onClick={() => onSelectProduct(activeProduct)}
                  dir="rtl"
                  className="ml-2 text-xs font-medium text-[#4C363C] hover:text-[#24161A] underline underline-offset-4 decoration-[#24161A]/25"
                >
                  {activeProduct.name} · {activeProduct.volume}
                </button>
              )}
            </div>
          </div>
        </div>

        <div dir="rtl" className="lg:hidden px-5 sm:px-8 py-8 bg-[#FCF7F6] space-y-5 text-right">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold text-[#8E3B56]">
              {activeSlide.eyebrow}
            </p>
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`عرض المنتج ${index + 1}`}
                    onClick={() => setActiveIndex(index)}
                    className={`h-[3px] rounded-full transition-all ${
                      isActive ? 'w-7 bg-[#8E3B56]' : 'w-3.5 bg-[#24161A]/20'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <h2 className="font-serif text-[2.2rem] leading-[1.2] font-bold text-[#24161A]">
            {activeSlide.headline}
          </h2>

          <p className="text-sm sm:text-base leading-relaxed text-[#5E444B]">
            {activeSlide.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#collection"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors whitespace-nowrap"
            >
              <span>اكتشفي المجموعة</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </a>
            {activeProduct && (
              <button
                type="button"
                onClick={() => onSelectProduct(activeProduct)}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#24161A] bg-white border border-[#EBDCD9] rounded-md whitespace-nowrap"
              >
                <span>عرض المنتج</span>
                <span className="font-semibold tabular-nums text-[#8E3B56]">
                  {formatPrice(activeProduct.price)}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
        <div className="space-y-1">
          <p className="font-semibold text-[#24161A]">الدفع عند الاستلام</p>
          <p className="text-[#6E545A]">ادفعي نقداً عند التسليم أو بالبطاقة البنكية</p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-[#24161A]">منتجات أصلية 100%</p>
          <p className="text-[#6E545A]">علامات موثوقة: medicube وcelimax وYCHZ</p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-[#24161A]">توصيل سريع بالمغرب</p>
          <p className="text-[#6E545A]">مجاني ابتداءً من 490 د.م. (2 إلى 4 أيام عمل)</p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-[#24161A]">إرجاع خلال 30 يوماً</p>
          <p className="text-[#6E545A]">خدمة الزبناء: bonjour@eurolya.com</p>
        </div>
      </div>
    </section>
  );
}
