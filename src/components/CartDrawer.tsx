import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  EurolyaProduct,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  buildWhatsAppOrderUrl,
  formatPrice,
} from '../data/eurolyaData';
import { savePendingOrder } from '../lib/orders';

export interface CartItem {
  product: EurolyaProduct;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  externalNotice?: {
    type: 'success' | 'cancelled' | 'error';
    orderRef?: string;
    message: string;
  } | null;
  onClearExternalNotice?: () => void;
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  externalNotice,
  onClearExternalNotice,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [orderRef, setOrderRef] = useState('');
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [confirmedWhatsAppUrl, setConfirmedWhatsAppUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe'>('cod');
  const [stripeUnconfigured, setStripeUnconfigured] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    city: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (externalNotice?.type === 'success') {
      setOrderRef(externalNotice.orderRef || '');
      setConfirmationMessage(externalNotice.message);
      setStep('confirmed');
    } else if (externalNotice?.type === 'cancelled') {
      setFormError(externalNotice.message);
      setStep('cart');
    } else if (externalNotice?.type === 'error') {
      setFormError(externalNotice.message);
    }
  }, [externalNotice]);

  useEffect(() => {
    if (!isOpen) {
      if (step === 'confirmed') {
        setStep('cart');
        setConfirmedWhatsAppUrl('');
        onClearExternalNotice?.();
      }
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, step, onClearExternalNotice]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingCost =
    items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_COST;
  const total = subtotal + shippingCost;
  const progressPercent = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const validateForm = (): boolean => {
    if (
      formData.fullName.trim().length < 2 ||
      formData.phone.trim().length < 6 ||
      formData.city.trim().length < 2
    ) {
      setFormError('يرجى إدخال الاسم الكامل ورقم الهاتف والمدينة بشكل صحيح.');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleCashOnDelivery = async () => {
    if (!validateForm() || items.length === 0) return;
    setSubmitting(true);
    setFormError('');
    const newRef = `EU-${Math.floor(100000 + Math.random() * 900000)}`;
    const subtotalCents = Math.round(subtotal * 100);
    const shippingCents = Math.round(shippingCost * 100);

    try {
      await savePendingOrder({
        orderRef: newRef,
        customerName: formData.fullName,
        customerEmail: '',
        phone: formData.phone,
        address: '',
        postalCode: '',
        city: formData.city,
        country: 'المغرب',
        items: items.map((item) => ({
          id: item.product.id,
          name: `${item.product.brand} — ${item.product.name}`,
          quantity: item.quantity,
          unitPriceCents: Math.round(item.product.price * 100),
        })),
        subtotalCents,
        shippingCents,
        totalCents: subtotalCents + shippingCents,
        paymentMethod: 'cod',
        stripeSessionId: '',
      });

      const whatsappUrl = buildWhatsAppOrderUrl({
        orderRef: newRef,
        customerName: formData.fullName,
        phone: formData.phone,
        city: formData.city,
        items: items.map((item) => ({
          name: `${item.product.brand} — ${item.product.name}`,
          quantity: item.quantity,
          lineTotal: item.product.price * item.quantity,
        })),
        shippingCost,
        total,
      });

      setOrderRef(newRef);
      setConfirmedWhatsAppUrl(whatsappUrl);
      setConfirmationMessage(
        `تم تسجيل طلبك رقم ${newRef} بنجاح (الدفع عند الاستلام). المبلغ المطلوب عند التسليم: ${formatPrice(total)}. سنتواصل معك هاتفياً عبر ${formData.phone} لتأكيد الإرسال.`,
      );
      onClearCart();
      setStep('confirmed');
    } catch {
      setFormError('تعذّر تسجيل الطلب في الوقت الحالي. يرجى المحاولة مجدداً.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (paymentMethod === 'cod') {
      await handleCashOnDelivery();
      return;
    }
    if (!validateForm() || items.length === 0) return;

    setSubmitting(true);
    setStripeUnconfigured(false);
    const newRef = `EU-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const response = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderRef: newRef,
          customer: {
            fullName: formData.fullName.trim(),
          },
          items: items.map((item) => ({
            id: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        configured?: boolean;
        url?: string;
        sessionId?: string;
        orderRef?: string;
        subtotalCents?: number;
        shippingCents?: number;
        totalCents?: number;
        items?: { id: string; name: string; quantity: number; unitPriceCents: number }[];
        error?: string;
      };

      if (response.status === 503 && data.configured === false) {
        setStripeUnconfigured(true);
        setFormError(
          data.error ||
            'الدفع بالبطاقة البنكية عبر Stripe غير مفعّل بعد. يمكنك تسجيل طلبك في قائمة الانتظار أسفله.',
        );
        return;
      }

      if (!response.ok || !data.url || !data.sessionId || !data.items) {
        setFormError(data.error || 'تعذّر بدء عملية الدفع حالياً.');
        return;
      }

      await savePendingOrder({
        orderRef: data.orderRef || newRef,
        customerName: formData.fullName,
        customerEmail: '',
        phone: formData.phone,
        address: '',
        postalCode: '',
        city: formData.city,
        country: 'المغرب',
        items: data.items,
        subtotalCents: data.subtotalCents ?? Math.round(subtotal * 100),
        shippingCents: data.shippingCents ?? Math.round(shippingCost * 100),
        totalCents: data.totalCents ?? Math.round(total * 100),
        paymentMethod: 'stripe',
        stripeSessionId: data.sessionId,
      });

      window.location.assign(data.url);
    } catch {
      setFormError('خطأ في الاتصال بخادم الدفع. يرجى المحاولة مجدداً.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePendingOnly = async () => {
    if (!validateForm() || items.length === 0) return;
    setSubmitting(true);
    setFormError('');
    const newRef = `EU-${Math.floor(100000 + Math.random() * 900000)}`;
    const subtotalCents = Math.round(subtotal * 100);
    const shippingCents = Math.round(shippingCost * 100);

    try {
      await savePendingOrder({
        orderRef: newRef,
        customerName: formData.fullName,
        customerEmail: '',
        phone: formData.phone,
        address: '',
        postalCode: '',
        city: formData.city,
        country: 'المغرب',
        items: items.map((item) => ({
          id: item.product.id,
          name: `${item.product.brand} — ${item.product.name}`,
          quantity: item.quantity,
          unitPriceCents: Math.round(item.product.price * 100),
        })),
        subtotalCents,
        shippingCents,
        totalCents: subtotalCents + shippingCents,
        paymentMethod: 'cod',
        stripeSessionId: '',
      });

      const whatsappUrl = buildWhatsAppOrderUrl({
        orderRef: newRef,
        customerName: formData.fullName,
        phone: formData.phone,
        city: formData.city,
        items: items.map((item) => ({
          name: `${item.product.brand} — ${item.product.name}`,
          quantity: item.quantity,
          lineTotal: item.product.price * item.quantity,
        })),
        shippingCost,
        total,
      });

      setOrderRef(newRef);
      setConfirmedWhatsAppUrl(whatsappUrl);
      setConfirmationMessage(
        `تم تسجيل طلبك رقم ${newRef} بنجاح (الدفع عند الاستلام). المبلغ المطلوب عند التسليم: ${formatPrice(total)}. سنتواصل معك هاتفياً عبر ${formData.phone} لتأكيد الإرسال.`,
      );
      onClearCart();
      setStep('confirmed');
    } catch {
      setFormError('تعذّر تسجيل الطلب في الوقت الحالي.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
    >
      <aside
        className="w-full max-w-md h-full bg-white border-s border-[#EBDCD9] flex flex-col shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#EBDCD9] flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-[#24161A]">
            {step === 'cart' && 'سلة التسوق'}
            {step === 'checkout' && 'التوصيل والدفع'}
            {step === 'confirmed' && 'تم تأكيد الطلب'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="p-2 text-[#6E545A] hover:text-[#24161A] hover:bg-[#F5ECEA] rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'cart' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#FCF7F6] border-b border-[#EBDCD9]">
                <p className="text-xs text-[#24161A]">
                  {remainingForFreeShipping === 0 ? (
                    'مبروك! استفدتِ من التوصيل المجاني داخل المغرب.'
                  ) : (
                    <>
                      تبقّى{' '}
                      <span className="font-semibold tabular-nums">
                        {formatPrice(remainingForFreeShipping)}
                      </span>{' '}
                      فقط للحصول على توصيل مجاني بالمغرب.
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full bg-[#EBDCD9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#8E3B56] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-md bg-[#FDF2F2] border border-[#E8C5C5] text-xs text-[#7A271A]">
                {formError}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-8 h-8 text-[#9C8288]" aria-hidden="true" />
                  <p className="mt-4 font-serif text-2xl text-[#24161A]">
                    سلتك فارغة
                  </p>
                  <p className="mt-2 text-sm text-[#6E545A] max-w-xs">
                    تصفّحي تشكيلتنا من ستة مستحضرات أساسية لبناء روتينك اليومي.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 text-xs font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors"
                  >
                    اكتشفي المجموعة
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#EBDCD9]">
                  {items.map(({ product, quantity }) => (
                    <li key={product.id} className="py-4 flex gap-4">
                      <img
                        src={product.image}
                        alt={`${product.brand} ${product.name}`}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-md object-contain p-1 bg-white border border-[#EBDCD9] shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#24161A] leading-snug">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#6E545A] mt-0.5">{product.volume}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`إزالة ${product.name}`}
                            className="p-1 text-[#9C8288] hover:text-[#7A271A] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#EBDCD9] rounded-md">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, -1)}
                              aria-label="إنقاص الكمية"
                              className="p-1.5 text-[#24161A] hover:bg-[#F5ECEA] rounded-s-md"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, 1)}
                              aria-label="زيادة الكمية"
                              className="p-1.5 text-[#24161A] hover:bg-[#F5ECEA] rounded-e-md"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#24161A] tabular-nums">
                            {formatPrice(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#EBDCD9] bg-[#FCF7F6] space-y-3">
                <div className="flex justify-between text-sm text-[#6E545A]">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-[#6E545A]">
                  <span>التوصيل داخل المغرب</span>
                  <span className="tabular-nums">
                    {shippingCost === 0 ? 'مجاني' : formatPrice(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#24161A] pt-2 border-t border-[#EBDCD9]">
                  <span>المجموع شامل الرسوم</span>
                  <span className="tabular-nums">{formatPrice(total)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setStep('checkout');
                  }}
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors mt-2"
                >
                  إتمام الطلب
                </button>
              </div>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3.5">
              <p className="text-xs text-[#6E545A] leading-relaxed">
                أدخلي معلومات التوصيل واختاري طريقة الدفع المناسبة لك.
              </p>

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-[#24161A] mb-1.5">
                  طريقة الدفع
                </legend>
                <label
                  className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#8E3B56] bg-[#F8ECEF]'
                      : 'border-[#EBDCD9] bg-white hover:border-[#DEC9C6]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => {
                      setPaymentMethod('cod');
                      setStripeUnconfigured(false);
                      setFormError('');
                    }}
                    className="mt-1 accent-[#8E3B56]"
                  />
                  <Banknote
                    className="w-4 h-4 text-[#8E3B56] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs leading-relaxed">
                    <p className="font-semibold text-[#24161A]">
                      الدفع عند الاستلام
                    </p>
                    <p className="text-[#6E545A]">
                      ادفعي نقداً للموزّع عند استلام طلبيتك في المغرب.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                    paymentMethod === 'stripe'
                      ? 'border-[#8E3B56] bg-[#F8ECEF]'
                      : 'border-[#EBDCD9] bg-white hover:border-[#DEC9C6]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={() => {
                      setPaymentMethod('stripe');
                      setFormError('');
                    }}
                    className="mt-1 accent-[#8E3B56]"
                  />
                  <CreditCard
                    className="w-4 h-4 text-[#8E3B56] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs leading-relaxed">
                    <p className="font-semibold text-[#24161A]">
                      الدفع بالبطاقة البنكية
                    </p>
                    <p className="text-[#6E545A]">
                      Visa · Mastercard · Apple Pay عبر Stripe
                    </p>
                  </div>
                </label>
              </fieldset>

              <div>
                <label className="block text-xs font-medium text-[#24161A] mb-1">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="سلمى بنعلي"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCF7F6] border border-[#EBDCD9] rounded-md focus:outline-none focus:border-[#8E3B56]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#24161A] mb-1">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="06 12 34 56 78"
                  className="w-full px-3.5 py-2.5 text-sm text-start bg-[#FCF7F6] border border-[#EBDCD9] rounded-md focus:outline-none focus:border-[#8E3B56]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#24161A] mb-1">
                  المدينة
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="الدار البيضاء"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCF7F6] border border-[#EBDCD9] rounded-md focus:outline-none focus:border-[#8E3B56]"
                />
              </div>

              {formError && (
                <div className="p-3 rounded-md bg-[#FDF2F2] border border-[#E8C5C5] flex items-start gap-2 text-xs text-[#7A271A]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}
            </div>

            <div className="px-6 py-5 border-t border-[#EBDCD9] bg-[#FCF7F6] space-y-2.5">
              <div className="flex justify-between text-base font-semibold text-[#24161A]">
                <span>المبلغ المطلوب</span>
                <span className="tabular-nums">{formatPrice(total)}</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] disabled:opacity-60 rounded-md transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>
                      {paymentMethod === 'cod'
                        ? 'جاري تأكيد الطلب…'
                        : 'جاري التحويل إلى Stripe…'}
                    </span>
                  </>
                ) : paymentMethod === 'cod' ? (
                  <>
                    <Banknote className="w-4 h-4" aria-hidden="true" />
                    <span>تأكيد الطلب عند الاستلام · {formatPrice(total)}</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    <span>ادفعي بالبطاقة · {formatPrice(total)}</span>
                  </>
                )}
              </button>

              {paymentMethod === 'stripe' && stripeUnconfigured && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSavePendingOnly()}
                  className="w-full py-2.5 px-4 text-xs font-semibold border border-[#8E3B56] text-[#8E3B56] bg-white hover:bg-[#F8ECEF] rounded-md transition-colors"
                >
                  تأكيد الطلب بالدفع عند الاستلام بدلاً من ذلك
                </button>
              )}

              <a
                href={buildWhatsAppOrderUrl({
                  customerName: formData.fullName,
                  phone: formData.phone,
                  city: formData.city,
                  items: items.map((item) => ({
                    name: `${item.product.brand} — ${item.product.name}`,
                    quantity: item.quantity,
                    lineTotal: item.product.price * item.quantity,
                  })),
                  shippingCost,
                  total,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#166534] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>أو أرسلي الطلب مباشرة عبر واتساب</span>
              </a>

              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-full py-1.5 text-xs font-medium text-[#6E545A] hover:text-[#24161A]"
              >
                العودة إلى السلة
              </button>

              <p className="text-[11px] text-center text-[#6E545A] pt-1">
                {paymentMethod === 'cod'
                  ? 'لا يُطلب أي دفع مسبق · ادفعي نقداً عند الاستلام'
                  : 'معاملة مشفّرة SSL · Visa · Mastercard · Apple Pay'}
              </p>
            </div>
          </form>
        )}

        {step === 'confirmed' && (
          <div className="flex-1 px-6 py-12 flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="w-10 h-10 text-[#8E3B56]" aria-hidden="true" />
            <h3 className="mt-4 font-serif text-3xl text-[#24161A]">
              طلب رقم{' '}
              <span dir="ltr" className="inline-block">
                {orderRef || 'مسجّل'}
              </span>
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#6E545A] max-w-xs">
              {confirmationMessage || 'شكراً لطلبك. يقوم فريقنا بتجهيز طلبيتك.'}
            </p>
            <div className="mt-7 w-full max-w-xs flex flex-col gap-2.5">
              {confirmedWhatsAppUrl && (
                <a
                  href={confirmedWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>أرسلي تفاصيل الطلب عبر واتساب</span>
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full px-6 py-2.5 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors"
              >
                العودة إلى المتجر
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
