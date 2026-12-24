import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { STORE_MEDIA } from '../data/eurolyaData';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40">
      {bannerVisible && (
        <div className="bg-[#8E3B56] text-[#FCF7F6] text-xs h-9 px-4 flex items-center justify-center relative">
          <p className="truncate max-w-[85%] text-center">
            الدفع عند الاستلام · توصيل مجاني بالمغرب ابتداءً من 490 د.م. · إرجاع خلال 30 يوماً
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="إغلاق شريط الإعلان"
            className="absolute start-3 p-1 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-[#FCF7F6]/95 backdrop-blur-md border-b border-[#EBDCD9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56] rounded-sm"
            aria-label="EUROLYA الرئيسية"
          >
            <img
              src={STORE_MEDIA.logo}
              alt="EUROLYA."
              referrerPolicy="no-referrer"
              className="h-7 sm:h-8 w-auto object-contain mix-blend-multiply"
            />
          </a>

          <nav
            aria-label="التصفح الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E545A]"
          >
            <a
              href="#collection"
              className="hover:text-[#24161A] transition-colors whitespace-nowrap shrink-0"
            >
              المجموعة
            </a>
            <a
              href="#marque"
              className="hover:text-[#24161A] transition-colors whitespace-nowrap shrink-0"
            >
              عن العلامة
            </a>
            <a
              href="#avis"
              className="hover:text-[#24161A] transition-colors whitespace-nowrap shrink-0"
            >
              آراء الزبونات
            </a>
            <a
              href="#questions"
              className="hover:text-[#24161A] transition-colors whitespace-nowrap shrink-0"
            >
              الأسئلة الشائعة
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`فتح سلة التسوق (${cartCount})`}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8E3B56]"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>السلة ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-[#24161A] hover:bg-[#F5ECEA] rounded-md transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="قائمة الجوال"
            className="md:hidden border-t border-[#EBDCD9] bg-[#FCF7F6] px-5 py-4 flex flex-col gap-3 text-sm font-medium text-[#24161A]"
          >
            <a href="#collection" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              المجموعة
            </a>
            <a href="#marque" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              عن العلامة
            </a>
            <a href="#avis" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              آراء الزبونات
            </a>
            <a href="#questions" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              الأسئلة الشائعة
            </a>
          </nav>
        )}
      </header>
    </div>
  );
}
