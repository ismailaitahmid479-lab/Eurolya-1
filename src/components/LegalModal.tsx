import { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  COMPANY_ADDRESS,
  COMPANY_NAME,
  SUPPORT_EMAIL,
  WHATSAPP_DISPLAY,
} from '../data/eurolyaData';

interface LegalModalProps {
  title: string | null;
  onClose: () => void;
}

const LEGAL_COPY: Record<string, string[]> = {
  'إشعارات قانونية': [
    `متجر ${COMPANY_NAME} متجر إلكتروني متخصص في مستحضرات العناية بالبشرة الأصلية داخل المملكة المغربية، الكائن مقره في: ${COMPANY_ADDRESS}.`,
    `للتواصل مع خدمة الزبناء: ${SUPPORT_EMAIL} أو الهاتف / واتساب: ${WHATSAPP_DISPLAY}.`,
    'لأي استفسار بخصوص طلبية أو التوصيل أو الإرجاع، يجيب فريقنا عبر البريد الإلكتروني أو واتساب خلال 24 ساعة عمل.',
  ],
  'التوصيل والإرجاع': [
    'يتم تجهيز الطلبات وشحنها خلال 24 إلى 48 ساعة عمل، ويصل التوصيل إلى جميع مدن المغرب خلال 2 إلى 4 أيام عمل. التوصيل مجاني ابتداءً من 490 د.م. من المشتريات (وإلا 39 د.م.).',
    'تستفيدين من مهلة 30 يوماً من تاريخ الاستلام لطلب إرجاع أي منتج غير مفتوح وفي عبوته الأصلية.',
    `لطلب الإرجاع أو الإبلاغ عن أي مشكل في الشحن، يرجى مراسلتنا على ${SUPPORT_EMAIL} أو عبر واتساب ${WHATSAPP_DISPLAY} مع ذكر رقم الطلب.`,
  ],
  'سياسة الخصوصية': [
    `تُعالج المعلومات المُدخلة عند الطلب أو عند الاشتراك في النشرة البريدية من طرف ${COMPANY_NAME} (${COMPANY_ADDRESS}) فقط من أجل متابعة طلبيتك وتأكيد التوصيل وإرسال جديد المتجر إذا رغبتِ في ذلك.`,
    `لا يتم بيع أي معطيات شخصية لأطراف ثالثة. يمكنك طلب الاطلاع على بياناتك أو حذفها في أي وقت عبر البريد ${SUPPORT_EMAIL}.`,
  ],
  'شروط البيع': [
    `متجر ${COMPANY_NAME} (${COMPANY_ADDRESS}). جميع الأسعار معروضة بالدرهم المغربي (د.م.) شاملة جميع الرسوم. وتظهر رسوم التوصيل بوضوح قبل تأكيد الطلب.`,
    'يمكن الدفع نقداً عند الاستلام في جميع مدن المغرب، أو إلكترونياً عبر البطاقة البنكية عند تفعيل الخدمة.',
    `يُعد تأكيد أي طلب موافقة على الأسعار وأوصاف المنتجات المعروضة للبيع. لأي استفسار، يمكن التواصل معنا عبر ${SUPPORT_EMAIL}.`,
  ],
};

export function LegalModal({ title, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!title) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [title, onClose]);

  if (!title) return null;

  const paragraphs = LEGAL_COPY[title] ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-title"
    >
      <div
        className="w-full max-w-lg bg-white border border-[#EBDCD9] rounded-xl p-6 sm:p-8 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EBDCD9]">
          <h2 id="legal-title" className="font-serif text-2xl font-medium text-[#24161A]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 text-[#6E545A] hover:text-[#24161A] hover:bg-[#F5ECEA] rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#6E545A]">
          {paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-[#EBDCD9] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
