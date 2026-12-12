import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Layers, ShoppingBag, Sparkles } from 'lucide-react';
import { PRODUCTS, type Product } from '../data/products';
import { formatToman, toPersianDigits } from '../utils/format';
import { SmartImage } from './SmartImage';

interface SignatureRitualSectionProps {
  onInspectProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
  onAddBundle: (products: Product[], sourceEl?: HTMLElement | null) => void;
}

interface RitualPreset {
  id: string;
  tabLabel: string;
  subtitleEn: string;
  headline: string;
  summary: string;
  productIds: string[];
  stepRoles: string[];
  metrics: Array<{ label: string; note: string; pct: number }>;
}

const RITUALS: RitualPreset[] = [
  {
    id: 'nocturnal-gold',
    tabLabel: 'آیین شبانه طلای ۲۴ عیار',
    subtitleEn: 'Nocturnal Cellular Renewal',
    headline: 'سه گام طلایی برای پوست شیشه‌ای و لیفت عمیق هنگام خواب',
    summary:
      'هم‌افزایی هیالورونیک اسید چهاربعدی، پپتید طلای ۲۴ عیار و سرامید خاویار؛ طراحی‌شده توسط درماتولوژیست‌های ماهورا برای بازسازی سد دفاعی پوست در ساعات اوج ترمیم سلولی.',
    productIds: ['silk-hyaluronic-elixir', 'noir-gold-serum', 'caviar-amber-cream'],
    stepRoles: ['گام اول · آبرسانی عمقی', 'گام دوم · تغذیه با ورق طلا', 'گام سوم · قفل مخملی رطوبت'],
    metrics: [
      { label: 'افزایش شفافیت و درخشش پوست', note: 'پس از ۱۴ شب استفاده منظم', pct: 94 },
      { label: 'حفظ رطوبت ۷۲ ساعته اپیدرم', note: 'سنجش کلینیکی آزمایشگاه ژنو', pct: 97 },
      { label: 'کاهش ظاهر خطوط ریز و خستگی', note: 'رضایت شرکت‌کنندگان پنل', pct: 89 },
    ],
  },
  {
    id: 'olfactory-signature',
    tabLabel: 'هرم بویایی و لایه‌بندی عطر',
    subtitleEn: 'Haute Parfumerie Layering',
    headline: 'معماری رایحه: از طراوت ترنج و رز دمشقی تا وقار کهربا و عود سپید',
    summary:
      'در سنت عطرسازی گراس، لایه‌بندی دو اکستریت مکمل روی نقاط نبض، خط بویی منحصر به فرد خلق می‌کند که تنها متعلق به شخص شماست.',
    productIds: ['rose-de-damas-extrait', 'mahora-lor-edp', 'ambre-oud-blanc'],
    stepRoles: ['لایه لطیف · رز دمشقی', 'قلب رایحه · ماهورا لور', 'عمق شبانه · عود سپید'],
    metrics: [
      { label: 'نت آغازین · ترنج کالابریا، زعفران سرخ و لیچی', note: 'درخشش ۱۵ دقیقه نخست', pct: 90 },
      { label: 'نت میانی · یاس سامباک، رز دمشقی و زنبق فلورانس', note: 'قلب شاعرانه تا ۶ ساعت', pct: 93 },
      { label: 'نت پایه · کهربای طلایی، صندل میسور و عود سپید', note: 'ماندگاری بالای ۱۸ ساعت', pct: 98 },
    ],
  },
  {
    id: 'velvet-couture',
    tabLabel: 'استایل مخملی شب‌های پاریس',
    subtitleEn: 'Velvet Soirée Maquillage',
    headline: 'تضاد خیره‌کننده چشم‌های شامپاینی درخشان و لب‌های یاقوت مخملی',
    summary:
      'امضای آرایشی مزون ماهورا برای مجالس ویژه؛ بافت‌های فوق‌سبک و میکرونیزه که زیر نور استودیو و فلاش دوربین بدون کوچک‌ترین سنگینی می‌درخشند.',
    productIds: ['champagne-marble-palette', 'silk-luminous-powder', 'velvet-ruby-lipstick'],
    stepRoles: ['چشم‌ها · سایه شامپاینی', 'گونه‌ها · هاله ابریشمی', 'امضای نهایی · یاقوت سلطنتی'],
    metrics: [
      { label: 'خلوص رنگدانه و کاور یک‌ضرب', note: 'آسیاب سه‌مرحله‌ای میلان', pct: 96 },
      { label: 'ماندگاری بدون خشکی یا ریزش', note: 'غنی‌شده با اسکوالان و گل سرخ', pct: 92 },
      { label: 'بازتاب نور طبیعی (Soft-Focus)', note: 'میکرومروارید بدون اکلیل درشت', pct: 95 },
    ],
  },
];

export const SignatureRitualSection: React.FC<SignatureRitualSectionProps> = ({
  onInspectProduct,
  onAddToCart,
  onAddBundle,
}) => {
  const [activeId, setActiveId] = useState<string>(RITUALS[0].id);

  const activeRitual = useMemo(
    () => RITUALS.find((r) => r.id === activeId) ?? RITUALS[0],
    [activeId]
  );

  const ritualProducts = useMemo(
    () =>
      activeRitual.productIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [activeRitual]
  );

  const bundleTotal = useMemo(
    () => ritualProducts.reduce((sum, p) => sum + p.price, 0),
    [ritualProducts]
  );

  return (
    <section id="ritual" className="relative z-10 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div data-gsap-reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="text-right max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs text-[#E5B887] mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="font-latin tracking-[0.36em] uppercase">
                L&apos;Atelier des Rituels
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5EFE8] leading-snug">
              آیین‌های <span className="gold-text">هوشمند زیبایی و رایحه</span>
            </h2>
          </div>

          {/* Ritual Switcher Tabs */}
          <div className="glass-pill inline-flex items-center gap-1 rounded-2xl p-1.5 overflow-x-auto no-scrollbar self-start lg:self-auto max-w-full">
            {RITUALS.map((r) => {
              const active = r.id === activeId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveId(r.id)}
                  className={`relative shrink-0 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                    active ? 'text-[#140E0C]' : 'text-[#F5EFE8]/78 hover:text-[#F6DFC1]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ritual-active-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-l from-[#F3D7B2] via-[#E5B887] to-[#C9937A]"
                    />
                  )}
                  <span className="relative z-10">{r.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Ritual Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRitual.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
          >
            {/* Right Column (in RTL): Editorial Architecture & Sensory Bars */}
            <div className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between text-right">
              <div>
                <span className="font-latin text-xs tracking-[0.32em] text-[#E5B887] uppercase">
                  {activeRitual.subtitleEn}
                </span>
                <h3 className="mt-2.5 text-xl sm:text-2xl font-bold text-[#F5EFE8] leading-9">
                  {activeRitual.headline}
                </h3>
                <p className="mt-3.5 text-xs sm:text-sm leading-7 text-[#C8B9AB]/85">
                  {activeRitual.summary}
                </p>

                {/* Sensory / Clinical Architecture Bars */}
                <div className="mt-7 space-y-4">
                  {activeRitual.metrics.map((m, i) => (
                    <div key={m.label}>
                      <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                        <span className="font-medium text-[#F5EFE8]">{m.label}</span>
                        <span className="font-bold text-[#E5B887] shrink-0">
                          {toPersianDigits(m.pct)}٪
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5B887]/12">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${m.pct}%` }}
                          transition={{ duration: 0.75, delay: 0.1 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full bg-gradient-to-l from-[#F6DFC1] via-[#E5B887] to-[#C9937A]"
                        />
                      </div>
                      <p className="mt-1 text-[10px] text-[#B3A498]">{m.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bundle Add Action */}
              <div className="mt-8 pt-5 border-t border-[#E5B887]/15 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] text-[#B3A498]">مجموع سه آفرینش مکمل</p>
                  <p className="text-lg font-extrabold gold-text mt-0.5">
                    {formatToman(bundleTotal)}
                  </p>
                </div>
                <button
                  type="button"
                  data-magnetic
                  onClick={(e) => onAddBundle(ritualProducts, e.currentTarget)}
                  className="shimmer-btn inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm font-bold"
                >
                  <Layers className="relative z-10 w-4 h-4" />
                  <span className="relative z-10">افزودن کامل این روتین</span>
                </button>
              </div>
            </div>

            {/* Left Column (in RTL): 3 Curated Step Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {ritualProducts.map((product, idx) => (
                <div
                  key={product.id}
                  className="couture-card group relative flex flex-col overflow-hidden rounded-3xl p-3.5 text-right transition-all duration-300 hover:border-[#E5B887]/48"
                >
                  <div className="mb-2.5 flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold text-[#E5B887]">
                      {activeRitual.stepRoles[idx]}
                    </span>
                    <span className="font-latin text-sm font-bold text-[#F6DFC1]/55">
                      0{idx + 1}
                    </span>
                  </div>

                  <div
                    onClick={() => onInspectProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onInspectProduct(product);
                      }
                    }}
                    data-cursor-label="بررسی"
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl"
                  >
                    <SmartImage
                      src={product.image}
                      fallbackSrcs={product.fallbackImages}
                      alt={product.nameFa}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D090B]/85 to-transparent" />
                  </div>

                  <h4
                    onClick={() => onInspectProduct(product)}
                    className="mt-3 text-sm font-bold text-[#F5EFE8] group-hover:text-[#F6DFC1] transition-colors cursor-pointer line-clamp-1"
                  >
                    {product.nameFa}
                  </h4>
                  <p className="mt-1 text-[11px] leading-5 text-[#B3A498] line-clamp-2 flex-1">
                    {product.shortDesc}
                  </p>

                  <div className="mt-3.5 pt-3 border-t border-[#E5B887]/12 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F6DFC1]">
                      {formatToman(product.price)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onInspectProduct(product)}
                        aria-label="نمای نزدیک"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5B887]/30 text-[#E5B887] hover:bg-[#E5B887]/15 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => onAddToCart(product, e.currentTarget)}
                        aria-label="افزودن به سبد"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E5B887] text-[#140E0C] hover:brightness-110 transition"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
