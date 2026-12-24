import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { LogOut, RefreshCw, ShieldCheck, Trash2, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import {
  OrderRecord,
  OrderStatus,
  fetchAllOrdersForAdmin,
  removeOrder,
  updateOrderStatus,
} from '../lib/orders';
import { ADMIN_EMAIL } from '../shared/catalog';
import { formatPrice } from '../data/eurolyaData';

interface AdminOrdersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'في الانتظار',
  paid: 'مدفوعة',
  shipped: 'تم الشحن',
  delivered: 'تم التوصيل',
  cancelled: 'ملغاة',
};

function formatOrderAmount(cents: number, currency: 'MAD' | 'EUR' = 'MAD'): string {
  const amount = cents / 100;
  if (currency === 'EUR') {
    return `${amount.toFixed(2).replace('.', ',')} €`;
  }
  return formatPrice(amount);
}

export function AdminOrdersDrawer({ isOpen, onClose }: AdminOrdersDrawerProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [stripeStatus, setStripeStatus] = useState<{
    configured: boolean;
    mode: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const isAdmin =
    Boolean(user) &&
    user?.emailVerified === true &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const loadOrders = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchAllOrdersForAdmin();
      setOrders(list);
    } catch {
      setErrorMsg('تعذّر تحميل الطلبات لهذا الحساب.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/payments/status')
      .then((res) => res.json())
      .then((data: { configured: boolean; mode: string }) => setStripeStatus(data))
      .catch(() => setStripeStatus({ configured: false, mode: 'unconfigured' }));

    if (authReady && isAdmin) {
      void loadOrders();
    }
  }, [isOpen, authReady, isAdmin]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setErrorMsg('تم إلغاء تسجيل الدخول عبر Google أو رفضه.');
    }
  };

  const handleVerifyStripe = async (order: OrderRecord) => {
    if (!order.stripeSessionId) return;
    setFeedback('');
    setErrorMsg('');
    try {
      const res = await fetch(
        `/api/checkout/verify?session_id=${encodeURIComponent(order.stripeSessionId)}`,
      );
      const data = (await res.json()) as { paid?: boolean; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'تعذّر التحقق من الدفع عبر Stripe.');
        return;
      }
      if (data.paid) {
        await updateOrderStatus(order.id, 'paid');
        setOrders((prev) =>
          prev.map((item) => (item.id === order.id ? { ...item, status: 'paid' } : item)),
        );
        setFeedback(`تم تأكيد الدفع عبر Stripe للطلب ${order.orderRef}.`);
      } else {
        setFeedback(`الطلب ${order.orderRef} لا يزال في انتظار الدفع.`);
      }
    } catch {
      setErrorMsg('حدث خطأ أثناء التحقق من Stripe.');
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setErrorMsg('');
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((item) => (item.id === orderId ? { ...item, status: newStatus } : item)),
      );
    } catch {
      setErrorMsg('تعذّر تحديث حالة الطلب.');
    }
  };

  const handleDelete = async (orderId: string) => {
    setErrorMsg('');
    try {
      await removeOrder(orderId);
      setOrders((prev) => prev.filter((item) => item.id !== orderId));
    } catch {
      setErrorMsg('تعذّر حذف الطلب.');
    }
  };

  const paidOrders = orders.filter(
    (order) =>
      order.status === 'paid' || order.status === 'shipped' || order.status === 'delivered',
  );
  const paidMadCents = paidOrders
    .filter((order) => (order.currency || 'MAD') === 'MAD')
    .reduce((sum, order) => sum + order.totalCents, 0);
  const paidEurCents = paidOrders
    .filter((order) => order.currency === 'EUR')
    .reduce((sum, order) => sum + order.totalCents, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-orders-title"
    >
      <aside
        className="w-full max-w-2xl h-full bg-[#FCF7F6] border-s border-[#EBDCD9] flex flex-col shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-6 py-5 bg-white border-b border-[#EBDCD9] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#6E545A] tracking-wide">
              مساحة خاصة · الإدارة
            </p>
            <h2
              id="admin-orders-title"
              className="mt-1 font-serif text-3xl font-medium text-[#24161A]"
            >
              طلبات EUROLYA
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق لوحة الطلبات"
            className="p-2 text-[#6E545A] hover:text-[#24161A] hover:bg-[#F5ECEA] rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {stripeStatus && (
            <div className="p-4 bg-white border border-[#EBDCD9] rounded-lg flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 text-[#24161A]">
                <ShieldCheck className="w-4 h-4 text-[#8E3B56] shrink-0" aria-hidden="true" />
                <span>
                  الدفع بالبطاقة (Stripe):{' '}
                  <strong>
                    {stripeStatus.configured
                      ? `مفعّل (${stripeStatus.mode === 'live' ? 'وضع مباشر' : 'وضع تجريبي'})`
                      : 'يجب إضافة مفتاح STRIPE_SECRET_KEY في الإعدادات'}
                  </strong>
                </span>
              </div>
            </div>
          )}

          {!authReady ? (
            <p className="text-sm text-[#6E545A] py-8 text-center">جاري التحقق من الجلسة…</p>
          ) : !user ? (
            <div className="bg-white border border-[#EBDCD9] rounded-lg p-8 text-center space-y-4">
              <h3 className="font-serif text-2xl text-[#24161A]">
                تسجيل دخول البائع مطلوب
              </h3>
              <p className="text-sm text-[#6E545A] max-w-sm mx-auto">
                سجّل الدخول بحساب Google المخصّص للإدارة (
                <span dir="ltr" className="inline-block">
                  {ADMIN_EMAIL}
                </span>
                ) للاطلاع على طلبات الزبونات وإدارتها.
              </p>
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors"
              >
                تسجيل الدخول عبر Google
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="bg-white border border-[#EBDCD9] rounded-lg p-8 text-center space-y-4">
              <h3 className="font-serif text-2xl text-[#24161A]">دخول محصور</h3>
              <p className="text-sm text-[#6E545A]">
                الحساب المتصل (<span dir="ltr">{user.email}</span>) غير مصرّح له بقراءة
                طلبات الزبونات.
              </p>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="px-5 py-2 text-xs font-semibold border border-[#EBDCD9] rounded-md hover:bg-[#F5ECEA]"
              >
                تغيير الحساب
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EBDCD9]">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E545A] tabular-nums">
                  <span>
                    الطلبات: <strong className="text-[#24161A]">{orders.length}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    المداخيل المؤكدة:{' '}
                    <strong className="text-[#24161A]">
                      {formatPrice(paidMadCents / 100)}
                      {paidEurCents > 0
                        ? ` + ${(paidEurCents / 100).toFixed(2).replace('.', ',')} €`
                        : ''}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadOrders()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#EBDCD9] rounded-md hover:bg-[#F5ECEA]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تحديث</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => signOut(auth)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6E545A] hover:text-[#24161A]"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>

              {feedback && (
                <p className="text-xs p-3 rounded-md bg-[#F8ECEF] border border-[#E6CBD2] text-[#8E3B56]">
                  {feedback}
                </p>
              )}
              {errorMsg && (
                <p className="text-xs p-3 rounded-md bg-[#FDF2F2] border-[#E8C5C5] text-[#7A271A] border">
                  {errorMsg}
                </p>
              )}

              {loading ? (
                <p className="text-sm text-[#6E545A] py-10 text-center">
                  جاري تحميل الطلبات…
                </p>
              ) : orders.length === 0 ? (
                <div className="bg-white border border-[#EBDCD9] rounded-lg p-10 text-center">
                  <p className="font-serif text-2xl text-[#24161A]">
                    لا توجد طلبات حالياً
                  </p>
                  <p className="text-sm text-[#6E545A] mt-1">
                    ستظهر هنا الطلبات الجديدة التي تُرسل عبر السلة.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <article
                      key={order.id}
                      className="bg-white border border-[#EBDCD9] rounded-lg p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EBDCD9]">
                        <div className="text-sm font-semibold text-[#24161A] tabular-nums">
                          <span dir="ltr" className="inline-block">
                            {order.orderRef}
                          </span>{' '}
                          · {formatOrderAmount(order.totalCents, order.currency)}
                        </div>
                        <span className="text-xs font-medium text-[#6E545A]">
                          {order.paymentMethod === 'cod' ? 'الدفع عند الاستلام' : 'بطاقة (Stripe)'} ·{' '}
                          {STATUS_LABELS[order.status]}
                        </span>
                      </div>

                      <div className="text-xs leading-relaxed text-[#6E545A] space-y-1">
                        <p>
                          <strong className="text-[#24161A]">{order.customerName}</strong>
                          {order.customerEmail && (
                            <>
                              {' · '}
                              <span dir="ltr" className="inline-block">
                                {order.customerEmail}
                              </span>
                            </>
                          )}
                          {' · '}
                          <span dir="ltr" className="inline-block">
                            {order.phone}
                          </span>
                        </p>
                        <p>
                          {[order.address, [order.postalCode, order.city].filter(Boolean).join(' ')]
                            .filter(Boolean)
                            .join('، ')}
                          {order.country ? ` (${order.country})` : ''}
                        </p>
                        <p className="text-[#24161A] pt-1">{order.itemsSummary}</p>
                      </div>

                      <div className="pt-3 border-t border-[#EBDCD9] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`حالة الطلب ${order.orderRef}`}
                            value={order.status}
                            onChange={(event) =>
                              void handleStatusChange(
                                order.id,
                                event.target.value as OrderStatus,
                              )
                            }
                            className="text-xs px-2.5 py-1.5 bg-[#FCF7F6] border border-[#EBDCD9] rounded-md text-[#24161A]"
                          >
                            {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((status) => (
                              <option key={status} value={status}>
                                {STATUS_LABELS[status]}
                              </option>
                            ))}
                          </select>

                          {order.stripeSessionId && order.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => void handleVerifyStripe(order)}
                              className="px-3 py-1.5 text-xs font-semibold text-[#8E3B56] border border-[#E6CBD2] bg-[#F8ECEF] rounded-md hover:bg-[#F0DDE2]"
                            >
                              التحقق من دفع Stripe
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleDelete(order.id)}
                          aria-label={`حذف ${order.orderRef}`}
                          className="p-1.5 text-[#9C8288] hover:text-[#7A271A]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
