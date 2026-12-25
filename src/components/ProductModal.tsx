import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Link2, Minus, Plus, X } from 'lucide-react';
import { EurolyaProduct, formatPrice } from '../data/eurolyaData';

interface ProductModalProps {
  product: EurolyaProduct | null;
  onClose: () => void;
  onAddToCart: (product: EurolyaProduct, quantity: number) => void;
}

type DetailTab = 'bienfaits' | 'application' | 'precautions';

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('bienfaits');
  const [activeImage, setActiveImage] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setActiveTab('bienfaits');
    setActiveImage(0);
    setImageError(false);
    setLinkCopied(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const totalImages = product.gallery.length;
  const currentImage = product.gallery[activeImage] ?? product.image;

  const goPrev = () => {
    setImageError(false);
    setActiveImage((prev) => (prev - 1 + totalImages) % totalImages);
  };

  const goNext = () => {
    setImageError(false);
    setActiveImage((prev) => (prev + 1) % totalImages);
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?product=${encodeURIComponent(product.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setLinkCopied(true);
    }
    window.setTimeout(() => setLinkCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-[#EBDCD9] shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق بطاقة المنتج"
          className="absolute top-3.5 end-3.5 z-10 p-2 rounded-full bg-white/95 text-[#24161A] hover:bg-[#F5ECEA] transition-colors border border-[#EBDCD9]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="md:col-span-6 bg-[#FCF7F6] border-b md:border-b-0 md:border-e border-[#EBDCD9] p-5 sm:p-6 flex flex-col gap-4 min-w-0">
          <div className="relative flex-1 min-h-[260px] md:min-h-[340px] bg-white rounded-lg border border-[#EBDCD9] p-4 flex items-center justify-center overflow-hidden">
            {!imageError ? (
              <img
                src={currentImage}
                alt={`${product.brand} ${product.name}`}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full max-h-[360px] object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <span className="font-serif text-2xl text-[#24161A]">{product.name}</span>
              </div>
            )}

            {totalImages > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="الصورة السابقة"
                  className="absolute start-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#EBDCD9] text-[#24161A] hover:bg-[#F5ECEA] transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="الصورة التالية"
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#EBDCD9] text-[#24161A] hover:bg-[#F5ECEA] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span dir="ltr" className="absolute bottom-2.5 end-3 text-[11px] font-medium text-[#6E545A] bg-white/90 px-2 py-0.5 rounded border border-[#EBDCD9] tabular-nums">
                  {activeImage + 1} / {totalImages}
                </span>
              </>
            )}
          </div>

          {totalImages > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {product.gallery.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => {
                    setImageError(false);
                    setActiveImage(idx);
                  }}
                  aria-label={`عرض الصورة ${idx + 1} من ${product.name}`}
                  className={`w-16 h-16 shrink-0 bg-white rounded-md p-1 border overflow-hidden transition-colors ${
                    activeImage === idx
                      ? 'border-[#8E3B56] ring-1 ring-[#8E3B56]'
                      : 'border-[#EBDCD9] hover:border-[#9C8288]'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs text-[#6E545A]">
              <span dir="ltr" className="inline-block">{product.brand}</span> · {product.routineStep}
            </p>

            <h2
              id="pdp-title"
              className="mt-2 font-serif text-3xl font-bold text-[#24161A] leading-snug pe-6"
            >
              {product.name}
            </h2>

            <div className="mt-4 flex items-baseline justify-between gap-4 pb-5 border-b border-[#EBDCD9]">
              <p className="text-xl font-semibold text-[#24161A] tabular-nums">
                {formatPrice(product.price)}
              </p>
              <p className="text-xs text-[#6E545A]">
                الحجم: <span dir="ltr" className="font-semibold text-[#24161A]">{product.volume}</span> · متوفر
              </p>
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-5 border-b border-[#EBDCD9]" role="tablist">
                {[
                  { id: 'bienfaits', label: 'الفوائد' },
                  { id: 'application', label: 'طريقة الاستخدام' },
                  { id: 'precautions', label: 'الاحتياطات' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id as DetailTab)}
                    className={`pb-2.5 text-xs font-semibold transition-colors whitespace-nowrap border-b-2 -mb-px ${
                      activeTab === tab.id
                        ? 'border-[#8E3B56] text-[#24161A]'
                        : 'border-transparent text-[#6E545A] hover:text-[#24161A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="pt-4 text-sm leading-relaxed text-[#6E545A] min-h-[120px]">
                {activeTab === 'bienfaits' && (
                  <div className="space-y-3">
                    <p>{product.description}</p>
                    <p className="text-xs text-[#24161A]">
                      <span className="font-semibold">أنواع البشرة:</span> {product.skinTypes}
                    </p>
                    <p className="text-xs text-[#24161A]">
                      <span className="font-semibold">المكونات الفعّالة:</span>{' '}
                      {product.keyActives.join(' · ')}
                    </p>
                  </div>
                )}
                {activeTab === 'application' && <p>{product.usage}</p>}
                {activeTab === 'precautions' && <p>{product.precautions}</p>}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#EBDCD9]">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#EBDCD9] rounded-md bg-[#FCF7F6]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="إنقاص الكمية"
                  className="p-2.5 text-[#24161A] hover:bg-[#F5ECEA] rounded-s-md transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3.5 text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="زيادة الكمية"
                  className="p-2.5 text-[#24161A] hover:bg-[#F5ECEA] rounded-e-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-3 px-5 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors tabular-nums"
              >
                أضيفي للسلة · {formatPrice(product.price * quantity)}
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-semibold text-[#24161A] bg-[#FCF7F6] hover:bg-[#F5ECEA] border border-[#EBDCD9] rounded-md transition-colors"
            >
              {linkCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                  <span className="text-[#15803D]">تم نسخ رابط المنتج</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5 text-[#6E545A]" aria-hidden="true" />
                  <span>نسخ رابط المنتج (للإعلان أو المشاركة)</span>
                </>
              )}
            </button>

            <p className="text-xs text-[#6E545A]">
              الدفع عند الاستلام · توصيل مجاني بالمغرب ابتداءً من 490 د.م. · إرجاع خلال 30 يوماً
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
