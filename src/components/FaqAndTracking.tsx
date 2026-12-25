import { useState } from 'react';
import { ChevronDown, PackageSearch } from 'lucide-react';
import {
  FAQ_ITEMS,
  SUPPORT_EMAIL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/eurolyaData';

export function FaqAndTracking() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderEmail, setOrderEmail] = useState('');
  const [trackingFeedback, setTrackingFeedback] = useState<{
    type: 'info' | 'error';
    message: string;
  } | null>(null);

  const handleTrackSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedOrder = orderNumber.trim();
    const trimmedEmail = orderEmail.trim();
    if (!trimmedOrder || !trimmedEmail.includes('@')) {
      setTrackingFeedback({
        type: 'error',
        message: 'يرجى إدخال رقم طلب صحيح وعنوان بريدك الإلكتروني.',
      });
      return;
    }
    setTrackingFeedback({
      type: 'info',
      message: `تم استلام طلب تتبّع الطلب رقم ${trimmedOrder}. سيتواصل معك فريقنا خلال 24 ساعة عمل عبر البريد ${trimmedEmail} (${SUPPORT_EMAIL}).`,
    });
  };

  return (
    <section id="questions" className="py-16 lg:py-24 bg-[#FCF7F6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.04em] text-[#6E545A]">
              الأسئلة الشائعة
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24161A] mt-2">
              كل ما تحتاجين معرفته قبل الطلب
            </h2>

            <div className="mt-8 border-t border-[#EBDCD9]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id} className="border-b border-[#EBDCD9]">
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : item.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-start focus-visible:outline-none focus-visible:text-[#8E3B56]"
                    >
                      <span className="text-[15px] font-semibold text-[#24161A]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6E545A] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#8E3B56]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pe-8 text-sm leading-relaxed text-[#6E545A]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-[#EBDCD9] rounded-lg p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#8E3B56]">
                <PackageSearch className="w-5 h-5" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-medium text-[#24161A]">
                  تتبّع طلبك
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#6E545A]">
                تابعي حالة شحن طلبيتك باستخدام الرقم الذي وصلك عبر البريد الإلكتروني.
              </p>

              <form onSubmit={handleTrackSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="track-order"
                    className="block text-xs font-medium text-[#24161A] mb-1.5"
                  >
                    رقم الطلب
                  </label>
                  <input
                    id="track-order"
                    type="text"
                    dir="ltr"
                    value={orderNumber}
                    onChange={(event) => setOrderNumber(event.target.value)}
                    placeholder="EU-482910"
                    className="w-full px-3.5 py-2.5 text-sm text-start bg-[#FCF7F6] border border-[#EBDCD9] rounded-md text-[#24161A] placeholder:text-[#9C8288] focus:outline-none focus:ring-2 focus:ring-[#8E3B56]/25 focus:border-[#8E3B56]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="track-email"
                    className="block text-xs font-medium text-[#24161A] mb-1.5"
                  >
                    البريد الإلكتروني المستخدم عند الطلب
                  </label>
                  <input
                    id="track-email"
                    type="email"
                    dir="ltr"
                    value={orderEmail}
                    onChange={(event) => setOrderEmail(event.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 text-sm text-start bg-[#FCF7F6] border border-[#EBDCD9] rounded-md text-[#24161A] placeholder:text-[#9C8288] focus:outline-none focus:ring-2 focus:ring-[#8E3B56]/25 focus:border-[#8E3B56]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors"
                >
                  البحث عن طلبي
                </button>
              </form>

              {trackingFeedback && (
                <p
                  role="status"
                  className={`mt-4 text-xs leading-relaxed p-3 rounded-md border ${
                    trackingFeedback.type === 'error'
                      ? 'bg-[#FDF2F2] border-[#E8C5C5] text-[#7A271A]'
                      : 'bg-[#F8ECEF] border-[#E6CBD2] text-[#8E3B56]'
                  }`}
                >
                  {trackingFeedback.message}
                </p>
              )}

              <div className="mt-5 pt-5 border-t border-[#EBDCD9] text-xs text-[#6E545A] space-y-1.5">
                <p>
                  لديك سؤال مستعجل؟ راسلينا على{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    dir="ltr"
                    className="inline-block text-[#24161A] font-medium underline underline-offset-2 hover:text-[#8E3B56]"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                </p>
                <p>
                  أو عبر الهاتف / واتساب:{' '}
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-block text-[#24161A] font-medium underline underline-offset-2 hover:text-[#8E3B56]"
                  >
                    {WHATSAPP_DISPLAY}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
