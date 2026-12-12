import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Box, Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../data/products';
import { formatRating, formatToman, toPersianDigits } from '../utils/format';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  index: number;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onInspect: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index,
  isWishlisted,
  onToggleWishlist,
  onInspect,
  onAddToCart,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const imageWrapRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [addedFlash, setAddedFlash] = useState(false);

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setSpot({ x: px * 100, y: py * 100, active: true });
    setTilt({
      rx: (0.5 - py) * 6.5,
      ry: (px - 0.5) * 6.5,
    });
  };

  const handleLeave = () => {
    setSpot((s) => ({ ...s, active: false }));
    setTilt({ rx: 0, ry: 0 });
  };

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onAddToCart(product, imageWrapRef.current ?? e.currentTarget);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 780);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.58,
        delay: Math.min(index % 4, 3) * 0.065,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 1000 }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: spot.active
            ? 'transform 0.12s ease-out, border-color 0.3s ease'
            : 'transform 0.55s cubic-bezier(0.22,1,0.36,1), border-color 0.3s ease',
        }}
        className="couture-card group relative flex h-full flex-col overflow-hidden rounded-2xl hover:border-[#E5B887]/52"
      >
        {/* Mouse-following champagne spotlight glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(340px circle at ${spot.x}% ${spot.y}%, rgba(229, 184, 135, 0.17), transparent 65%)`,
          }}
        />

        {/* Product Image */}
        <div
          ref={imageWrapRef}
          onClick={() => onInspect(product)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspect(product);
            }
          }}
          data-cursor-label="نمای نزدیک"
          className="relative aspect-[4/5] w-full overflow-hidden"
        >
          <SmartImage
            src={product.image}
            fallbackSrcs={product.fallbackImages}
            fallbackTitle="MAHORA"
            fallbackSubtitle={product.nameEn.toUpperCase().slice(0, 22)}
            accentHex={product.accentHex}
            alt={product.nameFa}
            wrapperClassName="w-full h-full"
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
          />

          {/* Subtle bottom gradient for contrast */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0E0A0C] via-[#0E0A0C]/35 to-transparent" />

          {/* Top-right badges */}
          <div className="absolute top-3 right-3 z-10 flex flex-col items-start gap-1.5">
            {product.badge && (
              <span className="rounded-full border border-[#E5B887]/40 bg-[#0F0B0D]/80 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-[#F6DFC1]">
                {product.badge}
              </span>
            )}
            {discountPct > 0 && (
              <span className="rounded-full bg-[#E5B887] px-2.5 py-0.5 text-[10px] font-bold text-[#140E0C]">
                {toPersianDigits(discountPct)}٪ امتیاز
              </span>
            )}
          </div>

          {/* Top-left Wishlist + 3D indicator */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
            {product.sceneKey && (
              <span
                title="دارای مدل سه‌بعدی در ویترین"
                className="inline-flex items-center gap-1 rounded-full border border-[#E5B887]/35 bg-[#0F0B0D]/75 backdrop-blur-md px-2 py-1 text-[10px] font-latin tracking-wider text-[#E5B887]"
              >
                <Box className="w-3 h-3" />
                3D
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product.id);
              }}
              aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all ${
                isWishlisted
                  ? 'border-[#E5B887]/80 bg-[#E5B887]/22 text-[#F6DFC1]'
                  : 'border-white/18 bg-[#0F0B0D]/65 text-[#F5EFE8]/75 hover:border-[#E5B887]/55 hover:text-[#F6DFC1]'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isWishlisted ? 'fill-[#E5B887] text-[#E5B887] scale-110' : ''
                }`}
              />
            </button>
          </div>

          {/* Hover quick-inspect pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(product);
            }}
            className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-center gap-2 rounded-xl border border-[#E5B887]/38 bg-[#120D0F]/86 backdrop-blur-md py-2.5 text-xs font-medium text-[#F6DFC1] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus:opacity-100 focus:translate-y-0 transition-all duration-300 hover:bg-[#E5B887]/20"
          >
            <Eye className="w-3.5 h-3.5 text-[#E5B887]" />
            <span>نمای نزدیک و بررسی با ذره‌بین</span>
          </button>
        </div>

        {/* Card Body */}
        <div className="relative z-10 flex flex-1 flex-col p-4 sm:p-5 text-right">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#B3A498]">
            <span>{product.categoryLabel}</span>
            <span className="inline-flex items-center gap-1 text-[#F6DFC1]">
              <Star className="w-3 h-3 fill-[#E5B887] text-[#E5B887]" />
              {formatRating(product.rating)}
              <span className="text-[#B3A498]/75">({toPersianDigits(product.reviewsCount)})</span>
            </span>
          </div>

          <h3
            onClick={() => onInspect(product)}
            className="mt-2 text-base font-bold text-[#F5EFE8] leading-snug group-hover:text-[#F6DFC1] transition-colors cursor-pointer"
          >
            {product.nameFa}
          </h3>
          <p
            className="font-latin text-xs tracking-wider text-[#E5B887]/78 mt-0.5 truncate text-left"
            dir="ltr"
          >
            {product.nameEn}
          </p>

          <p className="mt-2.5 text-xs leading-6 text-[#C8B9AB]/82 line-clamp-2">
            {product.shortDesc}
          </p>

          {/* Footer: Price + Add to Cart */}
          <div className="mt-auto pt-4 flex items-end justify-between gap-2 border-t border-[#E5B887]/12">
            <div>
              {product.compareAtPrice && (
                <p className="text-[11px] text-[#B3A498]/60 line-through">
                  {formatToman(product.compareAtPrice)}
                </p>
              )}
              <p className="text-sm sm:text-[15px] font-bold text-[#F6DFC1]">
                {formatToman(product.price)}
              </p>
              <p className="text-[10px] text-[#B3A498]/75 mt-0.5">{product.volume}</p>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              data-magnetic
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-bold transition-all duration-300 ${
                addedFlash
                  ? 'bg-emerald-400/90 text-[#0B1410] scale-95'
                  : 'shimmer-btn'
              }`}
            >
              <ShoppingBag className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">{addedFlash ? 'افزوده شد' : 'افزودن'}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};
