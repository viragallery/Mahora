import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  Check,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Sun,
  Sunset,
  Truck,
  X,
} from 'lucide-react';
import type { Product, SceneFocusId } from '../data/products';
import { formatRating, formatToman, toPersianDigits } from '../utils/format';
import { SmartImage } from './SmartImage';

type StudioLight = 'daylight' | 'warm' | 'night';
type InfoTab = 'specs' | 'highlights' | 'usage';

interface StudioViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, sourceEl?: HTMLElement | null) => void;
  onViewIn3D?: (sceneKey: Exclude<SceneFocusId, 'overview'>) => void;
}

const LIGHT_CONFIG: Record<
  StudioLight,
  {
    label: string;
    icon: React.ReactNode;
    backdrop: string;
    overlay: string;
    imgFilter: string;
    kelvin: string;
  }
> = {
  daylight: {
    label: 'نور روز',
    icon: <Sun className="w-3.5 h-3.5" />,
    backdrop:
      'radial-gradient(circle at 50% 30%, #EFE9E1 0%, #CFC4B6 55%, #8F8376 100%)',
    overlay:
      'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.28), transparent 60%)',
    imgFilter: 'brightness(1.06) contrast(1.02) saturate(1.02)',
    kelvin: '۵۶۰۰K',
  },
  warm: {
    label: 'نور گرم',
    icon: <Sunset className="w-3.5 h-3.5" />,
    backdrop:
      'radial-gradient(circle at 50% 35%, #4A2F20 0%, #241510 58%, #0E0908 100%)',
    overlay:
      'radial-gradient(circle at 70% 25%, rgba(245,194,130,0.30), transparent 60%)',
    imgFilter: 'brightness(1.02) contrast(1.06) sepia(0.14) saturate(1.12)',
    kelvin: '۳۲۰۰K',
  },
  night: {
    label: 'حالت شب',
    icon: <Moon className="w-3.5 h-3.5" />,
    backdrop:
      'radial-gradient(circle at 50% 40%, #1B182B 0%, #0D0B14 60%, #050407 100%)',
    overlay:
      'radial-gradient(circle at 50% 15%, rgba(160,180,240,0.18), transparent 58%), radial-gradient(circle at 50% 85%, rgba(229,184,135,0.18), transparent 55%)',
    imgFilter: 'brightness(0.88) contrast(1.16) saturate(0.95)',
    kelvin: '۲۴۰۰K',
  },
};

const LOUPE_RADIUS = 82; // 164px optical lens diameter

export const StudioViewModal: React.FC<StudioViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onViewIn3D,
}) => {
  const [light, setLight] = useState<StudioLight>('warm');
  const [zoomEnabled, setZoomEnabled] = useState(true);
  const [zoomFactor, setZoomFactor] = useState<number>(2.8);
  const [lens, setLens] = useState({
    visible: false,
    px: 0,
    py: 0,
    stageW: 320,
    stageH: 400,
  });
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [tab, setTab] = useState<InfoTab>('highlights');
  const [qty, setQty] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const addBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!product) return;
    setActiveImgIdx(0);
    setQty(1);
    setTab('highlights');
    setLight('warm');
    setLens((l) => ({ ...l, visible: false }));

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  const gallery = useMemo(() => {
    if (!product) return [];
    return Array.from(new Set([product.image, ...product.fallbackImages])).slice(0, 3);
  }, [product]);

  const currentImage = gallery[activeImgIdx] ?? product?.image ?? '';
  const lc = LIGHT_CONFIG[light];

  const updateLens = (clientX: number, clientY: number) => {
    if (!zoomEnabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, clientY - rect.top));
    setLens({
      visible: true,
      px,
      py,
      stageW: rect.width,
      stageH: rect.height,
    });
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-2.5 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`استودیوی بررسی ${product.nameFa}`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/84 backdrop-blur-md"
          />

          {/* Modal Shell */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col lg:grid w-full max-w-5xl max-h-[92vh] overflow-y-auto lg:overflow-hidden lg:grid-cols-12 rounded-3xl border border-[#E5B887]/28 bg-[#120D0F] shadow-[0_35px_120px_rgba(0,0,0,0.82)]"
          >
            {/* Mobile-only clean top header bar (prevents any close-button overlap!) */}
            <div className="flex lg:hidden items-center justify-between border-b border-[#E5B887]/15 bg-[#120D0F] px-4 py-3 sticky top-0 z-30">
              <span className="text-xs font-bold text-[#F6DFC1] truncate">{product.nameFa}</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن پنجره"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5B887]/30 bg-[#1B1417] text-[#F5EFE8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Right Column in RTL: Interactive Lighting & Pixel-Exact Magnifier Stage */}
            <div
              className="relative lg:col-span-6 flex flex-col justify-between p-4 sm:p-6 min-h-[360px] lg:min-h-[610px] transition-all duration-700"
              style={{ background: lc.backdrop }}
            >
              {/* Studio top bar: Lighting modes + Magnifier zoom controls */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
                <div className="glass-pill inline-flex items-center gap-0.5 rounded-full p-1">
                  {(Object.keys(LIGHT_CONFIG) as StudioLight[]).map((k) => {
                    const item = LIGHT_CONFIG[k];
                    const active = light === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setLight(k)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                          active
                            ? 'bg-gradient-to-l from-[#F1D3AC] to-[#D6A26E] text-[#140E0C]'
                            : 'text-[#F5EFE8]/85 hover:text-white'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Optical Loupe Toggle + Magnification Levels */}
                <div className="glass-pill inline-flex items-center gap-1 rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setZoomEnabled((z) => !z);
                      setLens((l) => ({ ...l, visible: false }));
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      zoomEnabled ? 'text-[#F6DFC1]' : 'text-[#B3A498]'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5 text-[#E5B887]" />
                    <span>ذره‌بین</span>
                  </button>
                  {zoomEnabled &&
                    [2, 2.8, 3.8].map((zf, idx) => {
                      const labels = ['۲×', '۳×', '۴×'];
                      const active = zoomFactor === zf;
                      return (
                        <button
                          key={zf}
                          type="button"
                          onClick={() => setZoomFactor(zf)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                            active
                              ? 'bg-[#E5B887] text-[#140E0C]'
                              : 'text-[#C8B9AB] hover:text-[#F6DFC1]'
                          }`}
                        >
                          {labels[idx]}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Optical Stage Image + Pixel-Accurate Jeweler's Loupe */}
              <div className="relative my-4 flex-1 flex items-center justify-center">
                <div
                  ref={stageRef}
                  {...(zoomEnabled ? { 'data-hide-cursor': 'true' } : {})}
                  onMouseEnter={(e) => updateLens(e.clientX, e.clientY)}
                  onMouseMove={(e) => updateLens(e.clientX, e.clientY)}
                  onMouseLeave={() => setLens((l) => ({ ...l, visible: false }))}
                  onTouchMove={(e) => {
                    const t = e.touches[0];
                    if (t) updateLens(t.clientX, t.clientY);
                  }}
                  onTouchEnd={() => setLens((l) => ({ ...l, visible: false }))}
                  className="relative aspect-[4/5] w-full max-w-[350px] overflow-hidden rounded-2xl border border-white/18 shadow-[0_25px_70px_rgba(0,0,0,0.55)] select-none"
                >
                  <SmartImage
                    src={currentImage}
                    fallbackSrcs={product.fallbackImages}
                    fallbackTitle="MAHORA"
                    fallbackSubtitle={product.nameEn.toUpperCase()}
                    accentHex={product.accentHex}
                    alt={product.nameFa}
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover transition-[filter] duration-500"
                    style={{ filter: lc.imgFilter }}
                    loading="eager"
                  />

                  {/* Dynamic studio light wash */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-all duration-700"
                    style={{ background: lc.overlay }}
                  />

                  {/* True Pixel-Accurate Optical Magnifier Loupe (zero aspect-ratio distortion!) */}
                  {zoomEnabled && lens.visible && (
                    <div
                      dir="ltr"
                      aria-hidden="true"
                      className="pointer-events-none absolute z-20 overflow-hidden rounded-full border-2 border-[#F6DFC1] shadow-[0_16px_40px_rgba(0,0,0,0.72)]"
                      style={{
                        width: LOUPE_RADIUS * 2,
                        height: LOUPE_RADIUS * 2,
                        left: lens.px - LOUPE_RADIUS,
                        top: lens.py - LOUPE_RADIUS,
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          width: lens.stageW * zoomFactor,
                          height: lens.stageH * zoomFactor,
                          left: LOUPE_RADIUS - lens.px * zoomFactor,
                          top: LOUPE_RADIUS - lens.py * zoomFactor,
                          filter: lc.imgFilter,
                        }}
                      >
                        <SmartImage
                          src={currentImage}
                          fallbackSrcs={product.fallbackImages}
                          fallbackTitle="MAHORA"
                          fallbackSubtitle={product.nameEn.toUpperCase()}
                          accentHex={product.accentHex}
                          alt=""
                          wrapperClassName="w-full h-full"
                          className="w-full h-full object-cover"
                          loading="eager"
                        />
                      </div>

                      {/* Glass reflection & precision crosshair reticle */}
                      <div
                        className="absolute inset-0 rounded-full"
                        style={{
                          background:
                            'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, transparent 38%, rgba(0,0,0,0.18) 100%)',
                          boxShadow: 'inset 0 0 18px rgba(246,223,193,0.32)',
                        }}
                      />
                      <div className="absolute left-1/2 top-1/2 h-3 w-[1px] -translate-x-1/2 -translate-y-1/2 bg-[#F6DFC1]/65" />
                      <div className="absolute left-1/2 top-1/2 h-[1px] w-3 -translate-x-1/2 -translate-y-1/2 bg-[#F6DFC1]/65" />
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnails + Studio telemetry */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {gallery.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      className={`h-12 w-10 overflow-hidden rounded-lg border transition-all ${
                        activeImgIdx === i
                          ? 'border-[#F6DFC1] scale-105 shadow-[0_0_14px_rgba(229,184,135,0.5)]'
                          : 'border-white/20 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <SmartImage
                        src={img}
                        fallbackSrcs={product.fallbackImages}
                        alt={`نمای ${toPersianDigits(i + 1)}`}
                        wrapperClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}

                  {product.sceneKey && onViewIn3D && (
                    <button
                      type="button"
                      onClick={() => {
                        onViewIn3D(product.sceneKey!);
                        onClose();
                      }}
                      className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-medium text-[#F6DFC1] hover:border-[#E5B887] transition-colors"
                    >
                      <Box className="w-3.5 h-3.5 text-[#E5B887]" />
                      <span>مشاهده در صحنه ۳D</span>
                    </button>
                  )}
                </div>

                <span className="glass-pill rounded-full px-3 py-1 text-[10px] text-[#F6DFC1]/90">
                  {lc.kelvin} · {zoomEnabled ? 'نشانگر را روی بافت حرکت دهید' : 'ذره‌بین خاموش'}
                </span>
              </div>
            </div>

            {/* Left Column in RTL: Full Product Details */}
            <div className="lg:col-span-6 lg:overflow-y-auto p-6 sm:p-8 text-right flex flex-col">
              {/* Desktop Header Row with non-overlapping Close button */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#E5B887]">
                  <span>{product.categoryLabel}</span>
                  {product.badge && (
                    <>
                      <span className="h-1 w-1 rounded-full bg-[#E5B887]/50" />
                      <span className="rounded-full bg-[#E5B887]/15 px-2.5 py-0.5 text-[11px] text-[#F6DFC1]">
                        {product.badge}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="بستن پنجره"
                  className="hidden lg:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5B887]/28 bg-[#0B090A]/75 text-[#F5EFE8] hover:border-[#E5B887] hover:text-[#F6DFC1] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#F5EFE8] leading-snug">
                {product.nameFa}
              </h2>
              <p
                className="font-latin text-sm tracking-[0.22em] text-[#E5B887]/80 uppercase mt-1 text-left"
                dir="ltr"
              >
                {product.nameEn}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#C8B9AB]">
                <span className="inline-flex items-center gap-1 text-[#F6DFC1] font-medium">
                  <Star className="w-3.5 h-3.5 fill-[#E5B887] text-[#E5B887]" />
                  {formatRating(product.rating)} از ۵
                </span>
                <span>{toPersianDigits(product.reviewsCount)} دیدگاه تأییدشده</span>
                <span>حجم: {product.volume}</span>
              </div>

              <p className="mt-5 text-sm leading-8 text-[#E4D7C9]/85">{product.description}</p>

              {/* Tabs */}
              <div className="mt-6 flex items-center gap-1 border-b border-[#E5B887]/15">
                {(
                  [
                    { id: 'highlights', label: 'ترکیبات و ویژگی‌ها' },
                    { id: 'specs', label: 'مشخصات فنی' },
                    { id: 'usage', label: 'نحوه مصرف' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`relative px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                      tab === t.id ? 'text-[#F6DFC1]' : 'text-[#B3A498] hover:text-[#F5EFE8]'
                    }`}
                  >
                    {t.label}
                    {tab === t.id && (
                      <motion.span
                        layoutId="studio-tab-line"
                        className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-gradient-to-l from-[#E5B887] to-[#C9937A]"
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-4 min-h-[136px] text-sm">
                {tab === 'highlights' && (
                  <ul className="space-y-2.5">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-[#E4D7C9]/90">
                        <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E5B887]/18 text-[#E5B887]">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                        <span className="leading-6">{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {tab === 'specs' && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-[#E5B887]/12 bg-[#1A1316]/60 p-3">
                      <dt className="text-[#B3A498]">مبدأ ساخت</dt>
                      <dd className="mt-1 font-medium text-[#F5EFE8]">{product.specs.origin}</dd>
                    </div>
                    <div className="rounded-xl border border-[#E5B887]/12 bg-[#1A1316]/60 p-3">
                      <dt className="text-[#B3A498]">بافت / غلظت</dt>
                      <dd className="mt-1 font-medium text-[#F5EFE8]">{product.specs.finish}</dd>
                    </div>
                    <div className="rounded-xl border border-[#E5B887]/12 bg-[#1A1316]/60 p-3">
                      <dt className="text-[#B3A498]">مناسب برای</dt>
                      <dd className="mt-1 font-medium text-[#F5EFE8]">{product.specs.suitableFor}</dd>
                    </div>
                    <div className="rounded-xl border border-[#E5B887]/12 bg-[#1A1316]/60 p-3">
                      <dt className="text-[#B3A498]">کد اصالت محصول</dt>
                      <dd className="mt-1 font-latin tracking-widest text-[#E5B887]" dir="ltr">
                        {product.specs.sku}
                      </dd>
                    </div>
                  </dl>
                )}
                {tab === 'usage' && (
                  <p className="leading-8 text-[#E4D7C9]/88 rounded-xl border border-[#E5B887]/12 bg-[#1A1316]/50 p-4">
                    {product.usage}
                  </p>
                )}
              </div>

              {/* Price + Quantity + CTA */}
              <div className="mt-auto pt-6 border-t border-[#E5B887]/15">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    {product.compareAtPrice && (
                      <p className="text-xs text-[#B3A498]/65 line-through">
                        {formatToman(product.compareAtPrice)}
                      </p>
                    )}
                    <p className="text-2xl font-extrabold gold-text">
                      {formatToman(product.price * qty)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center rounded-full border border-[#E5B887]/25 bg-[#0B090A]/70 p-1">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="کاهش تعداد"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#F5EFE8] hover:bg-[#E5B887]/15"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#F6DFC1]">
                        {toPersianDigits(qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(10, q + 1))}
                        aria-label="افزایش تعداد"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#F5EFE8] hover:bg-[#E5B887]/15"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      ref={addBtnRef}
                      type="button"
                      onClick={() => {
                        onAddToCart(product, qty, addBtnRef.current);
                        onClose();
                      }}
                      className="shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                    >
                      <ShoppingBag className="relative z-10 w-4 h-4" />
                      <span className="relative z-10">افزودن به سبد خرید</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-5 text-[11px] text-[#B3A498]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E5B887]" />
                    ضمانت اصالت و سلامت فیزیکی
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#E5B887]" />
                    ارسال اکسپرس در بسته‌بندی لوکس
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
