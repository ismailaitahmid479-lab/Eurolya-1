import { useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import {
  CATEGORY_FILTERS,
  EurolyaProduct,
  ProductCategory,
  formatPrice,
} from '../data/eurolyaData';

interface ProductGridProps {
  products: EurolyaProduct[];
  activeCategory: ProductCategory;
  onCategoryChange: (category: ProductCategory) => void;
  onSelectProduct: (product: EurolyaProduct) => void;
  onAddToCart: (product: EurolyaProduct) => void;
}

function ProductCard({
  product,
  onSelectProduct,
  onAddToCart,
}: {
  product: EurolyaProduct;
  onSelectProduct: (product: EurolyaProduct) => void;
  onAddToCart: (product: EurolyaProduct) => void;
}) {
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-white border border-[#EBDCD9] rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-12px_rgba(114,45,68,0.12)]">
      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-white p-5 sm:p-6 border-b border-[#F5ECEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8E3B56]"
      >
        {!imageError ? (
          <img
            src={product.image}
            alt={`${product.brand} ${product.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F5ECEA] to-[#EBDCD9] p-6 text-center rounded-md">
            <span className="font-serif text-xl text-[#24161A]">{product.name}</span>
          </div>
        )}
      </button>

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <p className="text-xs text-[#6E545A]">
          <span dir="ltr" className="inline-block">{product.brand}</span> ·{' '}
          <span dir="ltr" className="inline-block">{product.volume}</span>
          {product.tag ? ` · ${product.tag}` : ''}
        </p>

        <h3 className="mt-2 font-serif text-2xl font-bold leading-snug text-[#24161A]">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-start hover:text-[#8E3B56] transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#6E545A] flex-1">
          {product.shortBenefit}
        </p>

        <div className="mt-5 pt-4 border-t border-[#EBDCD9] flex items-center justify-between gap-4">
          <span className="text-[15px] font-semibold text-[#24161A] tabular-nums">
            {formatPrice(product.price)}
          </span>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#8E3B56] ${
              justAdded
                ? 'bg-[#8E3B56] text-white'
                : 'bg-[#F5ECEA] text-[#24161A] hover:bg-[#8E3B56] hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تمت الإضافة</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>أضيفي للسلة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  activeCategory,
  onCategoryChange,
  onSelectProduct,
  onAddToCart,
}: ProductGridProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.brand.toLowerCase().includes(normalizedQuery) ||
      product.shortBenefit.toLowerCase().includes(normalizedQuery) ||
      product.categoryLabel.toLowerCase().includes(normalizedQuery) ||
      product.keyActives.some((active) => active.toLowerCase().includes(normalizedQuery))
    );
  });

  return (
    <section id="collection" className="py-16 lg:py-24 bg-[#FCF7F6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#EBDCD9]">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-[#6E545A]">
              المختارات · الكتالوج الكامل
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#24161A]">
              ستة مستحضرات مصممة لتدوم في روتينك اليومي
            </h2>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#6E545A] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="ابحثي عن منتج أو مكوّن…"
              aria-label="ابحثي عن منتج"
              className="w-full ps-10 pe-9 py-2.5 text-sm bg-white border border-[#EBDCD9] rounded-md text-[#24161A] placeholder:text-[#9C8288] focus:outline-none focus:ring-2 focus:ring-[#8E3B56]/25 focus:border-[#8E3B56]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E545A] hover:text-[#24161A]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div
          className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2"
          role="tablist"
          aria-label="تصفية حسب الفئة"
        >
          {CATEGORY_FILTERS.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B56] ${
                  isActive
                    ? 'bg-[#8E3B56] text-white'
                    : 'bg-transparent text-[#6E545A] hover:bg-[#F5ECEA] hover:text-[#24161A]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {filteredProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 py-16 text-center bg-white border border-[#EBDCD9] rounded-lg px-6">
            <p className="font-serif text-2xl text-[#24161A]">
              لا يوجد منتج يطابق بحثك
            </p>
            <p className="text-sm text-[#6E545A] mt-2">
              جرّبي كلمة أخرى مثل «ريتينال» أو «كولاجين» أو «أرز».
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onCategoryChange('all');
              }}
              className="mt-5 px-5 py-2.5 text-xs font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md transition-colors"
            >
              إظهار جميع المنتجات
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
