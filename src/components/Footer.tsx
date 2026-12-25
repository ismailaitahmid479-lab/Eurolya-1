import { useState } from 'react';
import {
  COMPANY_NAME,
  SUPPORT_EMAIL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/eurolyaData';

interface FooterProps {
  onOpenAdmin: () => void;
  onOpenLegal: (title: string) => void;
}

export function Footer({ onOpenAdmin, onOpenLegal }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim().includes('@')) {
      setError('يرجى إدخال عنوان بريد إلكتروني صحيح.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#24161A] text-[#F5ECEA]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-4">
            <a
              href="#top"
              dir="ltr"
              className="inline-block font-serif text-2xl font-semibold tracking-[0.14em] text-white"
            >
              EUROLYA.
            </a>
            <p className="text-sm leading-relaxed text-white/70 max-w-sm">
              ستة مستحضرات للعناية بالبشرة مختارة بعناية لروتين يومي بسيط وواضح ولطيف على
              بشرتك.
            </p>
            <div className="space-y-1.5 text-xs text-white/75">
              <p>
                خدمة الزبناء:{' '}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  dir="ltr"
                  className="inline-block underline underline-offset-4 hover:text-white"
                >
                  {SUPPORT_EMAIL}
                </a>
              </p>
              <p>
                الهاتف:{' '}
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  dir="ltr"
                  className="inline-block underline underline-offset-4 hover:text-white"
                >
                  {WHATSAPP_DISPLAY}
                </a>
              </p>
              <p>
                واتساب:{' '}
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="inline-block underline underline-offset-4 hover:text-white"
                >
                  {WHATSAPP_DISPLAY}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-white/90">
              التصفح
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <a href="#top" className="hover:text-white transition-colors">
                  الرئيسية
                </a>
              </li>
              <li>
                <a href="#collection" className="hover:text-white transition-colors">
                  المجموعة
                </a>
              </li>
              <li>
                <a href="#marque" className="hover:text-white transition-colors">
                  عن العلامة
                </a>
              </li>
              <li>
                <a href="#questions" className="hover:text-white transition-colors">
                  الأسئلة الشائعة
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-white/90">
              معلومات
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('التوصيل والإرجاع')}
                  className="hover:text-white transition-colors text-start"
                >
                  التوصيل والإرجاع
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('سياسة الخصوصية')}
                  className="hover:text-white transition-colors text-start"
                >
                  سياسة الخصوصية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('شروط البيع')}
                  className="hover:text-white transition-colors text-start"
                >
                  شروط البيع
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('إشعارات قانونية')}
                  className="hover:text-white transition-colors text-start"
                >
                  إشعارات قانونية
                </button>
              </li>
              <li>
                <a
                  href="#avis"
                  className="hover:text-white transition-colors"
                >
                  آراء الزبونات
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-white/90">
              النشرة البريدية
            </h3>
            <p className="text-sm text-white/70 leading-relaxed">
              توصّلي بنصائح العناية اليومية وجديد المنتجات بدون رسائل مزعجة.
            </p>
            {subscribed ? (
              <p className="text-sm text-[#EBC4CF] pt-1">
                شكراً لاشتراكك. يسعدنا انضمامك إلى EUROLYA.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 pt-1">
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  aria-label="البريد الإلكتروني للنشرة البريدية"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm text-start bg-white/10 border border-white/15 rounded-md text-white placeholder:text-white/45 focus:outline-none focus:border-white/50"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 text-xs font-semibold bg-white text-[#24161A] hover:bg-[#F5ECEA] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  اشتركي
                </button>
              </form>
            )}
            {error && <p className="text-xs text-[#F5B7B1]">{error}</p>}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <div className="flex flex-wrap items-center gap-3">
            <p>© 2026 {COMPANY_NAME}. جميع الحقوق محفوظة.</p>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-white underline underline-offset-4 decoration-white/25 transition-colors"
            >
              لوحة البائع
            </button>
          </div>
          <p>الدفع عند الاستلام · Visa · Mastercard · Apple Pay</p>
        </div>
      </div>
    </footer>
  );
}
