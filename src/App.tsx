import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  EurolyaProduct,
  PRODUCTS,
  ProductCategory,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from './data/eurolyaData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductGrid } from './components/ProductGrid';
import { VideoShowcase } from './components/VideoShowcase';
import { BrandStory } from './components/BrandStory';
import { FaqAndTracking } from './components/FaqAndTracking';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { LegalModal } from './components/LegalModal';
import { AdminOrdersDrawer } from './components/AdminOrdersDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';

const CART_STORAGE_KEY = 'eurolya_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { id: string; quantity: number }[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const product = PRODUCTS.find((item) => item.id === entry.id);
        if (!product || !Number.isFinite(entry.quantity) || entry.quantity <= 0) {
          return null;
        }
        return { product, quantity: Math.floor(entry.quantity) };
      })
      .filter((entry): entry is CartItem => entry !== null);
  } catch {
    return [];
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [selectedProduct, setSelectedProduct] = useState<EurolyaProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [legalTitle, setLegalTitle] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<{
    type: 'success' | 'cancelled' | 'error';
    orderRef?: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    try {
      const serializable = cartItems.map((item) => ({
        id: item.product.id,
        quantity: item.quantity,
      }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // ignore storage errors in restricted contexts
    }
  }, [cartItems]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const productParam = params.get('product')?.trim().toLowerCase();
    if (productParam) {
      const matched = PRODUCTS.find(
        (item) =>
          item.id.toLowerCase() === productParam ||
          item.handle.toLowerCase() === productParam,
      );
      if (matched) {
        setSelectedProduct(matched);
      }
    }

    const status = params.get('checkout');
    const sessionId = params.get('session_id');
    const orderRef = params.get('order_ref') || '';

    if (!status) return;

    const cleanUrl = () => {
      window.history.replaceState({}, '', window.location.pathname);
    };

    if (status === 'cancelled') {
      setCheckoutNotice({
        type: 'cancelled',
        orderRef,
        message: 'تم إلغاء عملية الدفع. ما زالت منتجاتك محفوظة في السلة.',
      });
      setCartOpen(true);
      cleanUrl();
      return;
    }

    if (status === 'success' && sessionId) {
      fetch(`/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`)
        .then((res) => res.json())
        .then((data: { paid?: boolean; orderRef?: string; error?: string }) => {
          if (data.paid) {
            setCartItems([]);
            setCheckoutNotice({
              type: 'success',
              orderRef: data.orderRef || orderRef,
              message:
                'تم تأكيد الدفع بنجاح عبر Stripe. نقوم الآن بتجهيز طلبيتك.',
            });
          } else {
            setCheckoutNotice({
              type: 'error',
              orderRef: data.orderRef || orderRef,
              message:
                data.error ||
                'الدفع قيد التحقق. يمكنك التواصل معنا عبر bonjour@eurolya.com عند الحاجة.',
            });
          }
          setCartOpen(true);
          cleanUrl();
        })
        .catch(() => {
          setCheckoutNotice({
            type: 'error',
            orderRef,
            message: 'تعذّر التحقق من الدفع الآن. يرجى التواصل معنا للمساعدة.',
          });
          setCartOpen(true);
          cleanUrl();
        });
    }
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: EurolyaProduct, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleSelectProduct = (product: EurolyaProduct) => {
    setSelectedProduct(product);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('product', product.id);
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // ignore history errors in restricted contexts
    }
  };

  const handleCloseProduct = () => {
    setSelectedProduct(null);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('product')) {
        url.searchParams.delete('product');
        const nextSearch = url.searchParams.toString();
        window.history.replaceState(
          {},
          '',
          `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`,
        );
      }
    } catch {
      // ignore history errors in restricted contexts
    }
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FCF7F6] text-[#24161A]">
        <Header
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1">
          <HeroSection
            products={PRODUCTS}
            onSelectProduct={handleSelectProduct}
          />

          <ProductGrid
            products={PRODUCTS}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(product) => {
              handleAddToCart(product, 1);
            }}
          />

          <VideoShowcase
            product={PRODUCTS.find((item) => item.id === 'creme-eclat')}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(product) => {
              handleAddToCart(product, 1);
            }}
          />

          <BrandStory />

          <FaqAndTracking />
        </main>

        <Footer
          onOpenAdmin={() => setAdminOpen(true)}
          onOpenLegal={(title) => setLegalTitle(title)}
        />

        <ProductModal
          product={selectedProduct}
          onClose={handleCloseProduct}
          onAddToCart={(product, qty) => {
            handleAddToCart(product, qty);
            setCartOpen(true);
          }}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cartItems}
          externalNotice={checkoutNotice}
          onClearExternalNotice={() => setCheckoutNotice(null)}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
        />

        <AdminOrdersDrawer
          isOpen={adminOpen}
          onClose={() => setAdminOpen(false)}
        />

        <LegalModal
          title={legalTitle}
          onClose={() => setLegalTitle(null)}
        />

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`تواصلي معنا عبر واتساب ${WHATSAPP_DISPLAY}`}
          title={`واتساب: ${WHATSAPP_DISPLAY}`}
          className="fixed bottom-5 start-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#15803D] hover:bg-[#166534] text-white shadow-lg px-4 py-3 text-xs font-semibold transition-transform hover:scale-105"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline" dir="ltr">
            {WHATSAPP_DISPLAY}
          </span>
        </a>
      </div>
    </ErrorBoundary>
  );
}
