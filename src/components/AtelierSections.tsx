import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  Award,
  Check,
  Gift,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { EDITORIAL_IMAGES, TESTIMONIALS, type CategoryId } from '../data/products';
import { SmartImage } from './SmartImage';
import { MahoraLogo } from './MahoraLogo';
import { toPersianDigits } from '../utils/format';

interface AtelierSectionsProps {
  onSelectCategory: (cat: CategoryId) => void;
}

const PILLARS = [
  {
    icon: <Leaf className="w-5 h-5" />,
    title: 'عصاره‌های خالص و کمیاب',
    desc: 'برداشت پایدار از مزارع رز دمشق، زعفران خراسان و کاملیای ژاپن؛ ۱۰۰٪ وگان و بدون تست حیوانی.',
  },
  {
    icon: <Award className="w-5 h-5" />,
    title: 'فرمولاسیون لابراتواری اروپا',
    desc: 'تولید در کارگاه‌های باسابقه گراس، ژنو و میلان با بالاترین استانداردهای درماتولوژیک.',
  },
  {
    icon: <Gift className="w-5 h-5" />,
    title: 'هنر بسته‌بندی کلکسیونی',
    desc: 'هر سفارش در هاردباکس مخملی، روبان ساتن شامپاینی و مهر مومی دست‌ساز تقدیم می‌شود.',
  },
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    title: 'ضمانت اصالت و مشاوره VIP',
    desc: 'دارای کد اصالت قابل پیگیری و پشتیبانی اختصاصی متخصصان پوست و عطر ماهورا.',
  },
];

export const AtelierSections: React.FC<AtelierSectionsProps> = ({ onSelectCategory }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const jumpToCategory = (cat: CategoryId) => {
    onSelectCategory(cat);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* ── Brand Philosophy / Atelier ── */}
      <section id="atelier" className="relative z-10 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-16">
            {/* Editorial Layered Photography */}
            <div data-gsap-reveal className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] w-full max-w-md mx-auto overflow-hidden rounded-3xl border border-[#E5B887]/25 shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
                <SmartImage
                  src={EDITORIAL_IMAGES.atelierPrimary}
                  fallbackSrcs={[EDITORIAL_IMAGES.atelierSecondary]}
                  fallbackTitle="MAHORA"
                  fallbackSubtitle="ATELIER"
                  alt="آتلیه و فلسفه زیبایی ماهورا"
                  wrapperClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B090A]/65 via-transparent to-transparent" />
              </div>

              {/* Overlapping floating accent photo */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.8, delay: 0.15 }}
                className="hidden sm:block absolute -bottom-8 -left-4 lg:-left-10 w-44 aspect-[4/5] overflow-hidden rounded-2xl border-2 border-[#E5B887]/40 shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
              >
                <SmartImage
                  src={EDITORIAL_IMAGES.atelierSecondary}
                  fallbackSrcs={[EDITORIAL_IMAGES.atelierPrimary]}
                  alt="روغن کاملیا ماهورا"
                  wrapperClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
              </motion.div>

              {/* Floating stat badge */}
              <div className="glass-panel absolute top-6 -right-2 sm:-right-6 rounded-2xl px-4 py-3 text-right">
                <p className="text-2xl font-extrabold gold-text">{toPersianDigits(98)}٪</p>
                <p className="text-[11px] text-[#E4D7C9]/80">رضایت مشتریان وفادار</p>
              </div>
            </div>

            {/* Copy & Pillars */}
            <div data-gsap-reveal className="lg:col-span-7 text-right">
              <div className="inline-flex items-center gap-2 text-xs text-[#E5B887] mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span className="font-latin tracking-[0.36em] uppercase">L&apos;Esprit Mahora</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-snug text-[#F5EFE8]">
                جایی که <span className="gold-text">اصالت شرقی</span> با دانش زیبایی
                فرانسه پیوند می‌خورد
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-8 text-[#C8B9AB]/85 max-w-2xl">
                «ماهورا» به معنای درخشش آرام ماه است. ما باور داریم زیبایی واقعی در شتاب نیست؛
                در آیین‌های روزانه، لمس بافت‌های ابریشمی، و رایحه‌هایی است که خاطره شما را در
                فضا ماندگار می‌کنند.
              </p>

              <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PILLARS.map((p) => (
                  <div
                    key={p.title}
                    className="glass-panel rounded-2xl p-5 hover:border-[#E5B887]/40 transition-colors"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5B887]/14 border border-[#E5B887]/30 text-[#E5B887]">
                      {p.icon}
                    </div>
                    <h3 className="mt-3.5 text-sm sm:text-base font-bold text-[#F5EFE8]">
                      {p.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-6 text-[#C8B9AB]/80">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Customer Testimonials ── */}
      <section id="reviews" className="relative z-10 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-gsap-reveal className="text-center max-w-xl mx-auto">
            <span className="font-latin text-xs tracking-[0.38em] text-[#E5B887] uppercase">
              Client Chronicles
            </span>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold text-[#F5EFE8]">
              صدای <span className="gold-text">همراهان ماهورا</span>
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} data-gsap-reveal className="h-full">
                <motion.blockquote
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.32 }}
                  className="glass-panel relative flex h-full flex-col rounded-3xl p-7 text-right hover:border-[#E5B887]/42 transition-colors"
                >
                  <Quote className="w-8 h-8 text-[#E5B887]/28 mb-4" />
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#E5B887] text-[#E5B887]" />
                    ))}
                  </div>
                  <p className="text-sm leading-8 text-[#E4D7C9]/90 flex-1">«{t.quote}»</p>
                  <footer className="mt-6 pt-4 border-t border-[#E5B887]/12 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#F5EFE8]">{t.name}</p>
                      <p className="text-[11px] text-[#B3A498]">{t.city}</p>
                    </div>
                    <span className="rounded-full bg-[#E5B887]/10 border border-[#E5B887]/20 px-3 py-1 text-[10px] text-[#E5B887]">
                      {t.product}
                    </span>
                  </footer>
                </motion.blockquote>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Private Club Newsletter ── */}
      <section className="relative z-10 py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div
            data-gsap-reveal
            className="glass-panel relative overflow-hidden rounded-3xl px-6 py-12 sm:px-14 sm:py-16 text-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-[#E5B887]/16 blur-3xl"
            />
            <span className="font-latin text-xs tracking-[0.38em] text-[#E5B887] uppercase">
              Le Cercle Privé
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F5EFE8]">
              عضویت در <span className="gold-text">باشگاه خصوصی ماهورا</span>
            </h2>
            <p className="mt-3 max-w-lg mx-auto text-sm leading-7 text-[#C8B9AB]/85">
              دعوت‌نامه رونمایی نسخه‌های محدود، مشاوره رایگان پوست و کد هدیه اختصاصی را پیش از
              همه دریافت کنید.
            </p>

            {subscribed ? (
              <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-5 py-2.5 text-sm text-emerald-300">
                <Check className="w-4 h-4" />
                <span>به باشگاه خصوصی ماهورا خوش آمدید!</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="mt-7 mx-auto flex max-w-md flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="نشانی ایمیل شما…"
                  className="flex-1 rounded-full border border-[#E5B887]/28 bg-[#0B090A]/75 px-5 py-3 text-sm text-[#F5EFE8] placeholder:text-[#B3A498]/65 focus:border-[#E5B887]/75 focus:outline-none text-right"
                />
                <button
                  type="submit"
                  data-magnetic
                  className="shimmer-btn rounded-full px-7 py-3 text-sm font-bold shrink-0"
                >
                  <span className="relative z-10">عضویت ویژه</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── Luxury Footer ── */}
      <footer className="relative z-10 border-t border-[#E5B887]/15 bg-[#080607]/95 pt-16 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12">
            <div className="lg:col-span-4 text-right">
              <MahoraLogo variant="full" size="md" />
              <p className="mt-4 text-xs sm:text-sm leading-7 text-[#B3A498] max-w-sm">
                خانه فوق‌لوکس لوازم آرایشی، مراقبت پوستی و عطرهای نیش. تجربه‌ای شاعرانه از
                زیبایی، نور و اصالت برای بانوان و آقایان خوش‌سلیقه.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                <a
                  href="#hero"
                  aria-label="اینستاگرام ماهورا"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5B887]/25 text-[#E5B887] hover:bg-[#E5B887]/15 transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                    <circle cx="12" cy="12" r="4.2" />
                    <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href="mailto:concierge@mahora.paris"
                  aria-label="ایمیل ماهورا"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5B887]/25 text-[#E5B887] hover:bg-[#E5B887]/15 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-2 text-right">
              <h3 className="text-sm font-bold text-[#F6DFC1] mb-4">دسته‌بندی‌ها</h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#B3A498]">
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCategory('skincare')}
                    className="hover:text-[#E5B887] transition-colors"
                  >
                    سرم و مراقبت پوست
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCategory('makeup')}
                    className="hover:text-[#E5B887] transition-colors"
                  >
                    رژلب و آرایش صورت
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCategory('perfume')}
                    className="hover:text-[#E5B887] transition-colors"
                  >
                    عطر و ادکلن لوکس
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCategory('gifts')}
                    className="hover:text-[#E5B887] transition-colors"
                  >
                    پک‌های هدیه
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 text-right">
              <h3 className="text-sm font-bold text-[#F6DFC1] mb-4">خدمات مشتریان</h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#B3A498]">
                <li>
                  <a href="#ritual" className="hover:text-[#E5B887] transition-colors">
                    مشاوره آیین زیبایی و رایحه
                  </a>
                </li>
                <li>
                  <a href="#atelier" className="hover:text-[#E5B887] transition-colors">
                    ضمانت اصالت کالا
                  </a>
                </li>
                <li>
                  <a href="#campaign" className="hover:text-[#E5B887] transition-colors">
                    شرایط ارسال VIP رایگان
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="hover:text-[#E5B887] transition-colors">
                    تجربه و نظرات خریداران
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 text-right">
              <h3 className="text-sm font-bold text-[#F6DFC1] mb-4">بوتیک و ارتباط</h3>
              <ul className="space-y-3 text-xs sm:text-sm text-[#B3A498]">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#E5B887] shrink-0 mt-0.5" />
                  <span>تهران، خیابان فرشته، گالری مرکزی ماهورا، پلاک ۲۴</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#E5B887] shrink-0" />
                  <span dir="ltr">{toPersianDigits('021 - 2264 8800')}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#E5B887] shrink-0" />
                  <span className="font-latin tracking-wider text-xs" dir="ltr">
                    concierge@mahora.paris
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="gold-divider mb-6" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#B3A498]/75">
            <p>© {toPersianDigits(1405)} تمامی حقوق برای خانه زیبایی ماهورا محفوظ است.</p>
            <div className="flex items-center gap-4">
              <p className="font-latin tracking-[0.28em] uppercase text-[#E5B887]/65">
                MAHORA · HAUTE BEAUTÉ &amp; PARFUMERIE
              </p>
              <a
                href="#hero"
                data-magnetic
                aria-label="بازگشت به بالای صفحه"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5B887]/28 text-[#E5B887] hover:bg-[#E5B887]/15 transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
