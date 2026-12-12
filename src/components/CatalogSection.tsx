import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS, type CategoryId, type Product } from '../data/products';
import { toPersianDigits } from '../utils/format';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'popular' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  activeCategory: CategoryId;
  onCategoryChange: (cat: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onInspectProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  wishlistIds,
  onToggleWishlist,
  onInspectProduct,
  onAddToCart,
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyWishlist, setOnlyWishlist] = useState(false);

  const countsByCategory = useMemo(() => {
    const map: Record<CategoryId, number> = {
      all: PRODUCTS.length,
      skincare: 0,
      makeup: 0,
      perfume: 0,
      gifts: 0,
    };
    for (const p of PRODUCTS) {
      map[p.category] += 1;
    }
    return map;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (onlyWishlist && !wishlistIds.includes(p.id)) return false;
      const catOk = activeCategory === 'all' || p.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.nameFa.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.reviewsCount - a.reviewsCount);
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeCategory, onlyWishlist, searchQuery, sortBy, wishlistIds]);

  return (
    <section id="catalog" className="relative z-10 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div data-gsap-reveal className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 text-xs text-[#E5B887] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="font-latin tracking-[0.38em] uppercase">The Curated Collection</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F5EFE8]">
            آفرینش‌های <span className="gold-text">منتخب ماهورا</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#C8B9AB]/80 leading-8">
            شانزده اثر بی‌همتا در چهار جهان زیبایی؛ روی هر محصول کلیک کنید تا در استودیوی
            نورپردازی با ذره‌بین اپتیکال بافت آن را از نزدیک بررسی نمایید.
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div
          data-gsap-reveal
          className="mt-10 sm:mt-12 glass-panel rounded-2xl p-3.5 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
        >
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 xl:pb-0">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id && !onlyWishlist;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setOnlyWishlist(false);
                    onCategoryChange(cat.id);
                  }}
                  className={`relative shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
                    active ? 'text-[#140E0C]' : 'text-[#F5EFE8]/78 hover:text-[#F6DFC1]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-cat-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-l from-[#F1D3AC] via-[#E5B887] to-[#C9937A]"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                  <span
                    className={`relative z-10 text-[10px] ${
                      active ? 'text-[#140E0C]/75 font-bold' : 'text-[#E5B887]/70'
                    }`}
                  >
                    ({toPersianDigits(countsByCategory[cat.id])})
                  </span>
                </button>
              );
            })}

            {wishlistIds.length > 0 && (
              <button
                type="button"
                onClick={() => setOnlyWishlist((v) => !v)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium border transition-colors ${
                  onlyWishlist
                    ? 'border-[#E5B887] bg-[#E5B887]/20 text-[#F6DFC1]'
                    : 'border-[#E5B887]/22 text-[#E5B887] hover:border-[#E5B887]/55'
                }`}
              >
                <Heart className="w-3.5 h-3.5 fill-[#E5B887] text-[#E5B887]" />
                <span>برگزیده‌ها ({toPersianDigits(wishlistIds.length)})</span>
              </button>
            )}
          </div>

          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#E5B887]/75" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="جستجوی نام یا نت…"
                className="w-full rounded-full border border-[#E5B887]/22 bg-[#0B090A]/75 py-2 pr-10 pl-8 text-xs sm:text-sm text-[#F5EFE8] placeholder:text-[#B3A498]/65 focus:border-[#E5B887]/65 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="پاک کردن"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B3A498] hover:text-[#F6DFC1]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute right-3.5 w-3.5 h-3.5 text-[#E5B887]/75" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="مرتب‌سازی محصولات"
                className="w-full sm:w-auto appearance-none rounded-full border border-[#E5B887]/22 bg-[#0B090A]/75 py-2 pr-9 pl-5 text-xs sm:text-sm text-[#F5EFE8] focus:border-[#E5B887]/65 focus:outline-none"
              >
                <option value="featured">پیشنهاد ماهورا</option>
                <option value="popular">محبوب‌ترین‌ها</option>
                <option value="price-asc">ارزان‌ترین</option>
                <option value="price-desc">گران‌ترین</option>
              </select>
            </div>
          </div>
        </div>

        {/* Result count */}
        <div className="mt-5 mb-6 flex items-center justify-between text-xs text-[#B3A498] px-1">
          <span>
            نمایش <strong className="text-[#F6DFC1]">{toPersianDigits(filteredProducts.length)}</strong>{' '}
            محصول از {toPersianDigits(PRODUCTS.length)} آفرینش
          </span>
          {(activeCategory !== 'all' || searchQuery.trim() || onlyWishlist) && (
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onSearchChange('');
                setOnlyWishlist(false);
              }}
              className="text-[#E5B887] hover:underline"
            >
              پاکسازی همه فیلترها
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="glass-panel rounded-3xl py-20 px-6 text-center">
            <p className="text-lg font-semibold text-[#F5EFE8]">
              محصولی مطابق با فیلتر انتخابی شما یافت نشد
            </p>
            <p className="mt-2 text-sm text-[#B3A498]">
              عبارت دیگری را امتحان کنید یا فیلتر دسته‌بندی را بازنشانی نمایید.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onSearchChange('');
                setOnlyWishlist(false);
              }}
              className="shimmer-outline mt-6 rounded-full px-6 py-2.5 text-sm font-medium"
            >
              نمایش همه محصولات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onInspect={onInspectProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
