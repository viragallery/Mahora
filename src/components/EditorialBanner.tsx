import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowLeft, Check, Copy, Sparkles } from 'lucide-react';
import { EDITORIAL_IMAGES } from '../data/products';
import { SmartImage } from './SmartImage';

const MARQUEE_ITEMS = [
  'ضمانت اصالت ۱۰۰٪ کالا',
  'MAHORA · PARIS',
  'ارسال رایگان VIP بالای ۵ میلیون تومان',
  'HAUTE PARFUMERIE',
  'بسته‌بندی هدیه با مهر مومی طلایی',
  '24K GOLD SKINCARE',
  'فرمولاسیون وگان و بدون تست حیوانی',
  'COUTURE BEAUTY',
];

export const EditorialBanner: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 20 });
  const sy = useSpring(my, { stiffness: 120, damping: 20 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-4.2, 4.2]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [4.2, -4.2]);
  const imgX = useTransform(sx, [-0.5, 0.5], [-16, 16]);
  const imgY = useTransform(sy, [-0.5, 0.5], [-12, 12]);

  const handleCopyPromo = () => {
    try {
      navigator.clipboard?.writeText('MAHORA10');
    } catch {
      // ignore clipboard permissions
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section id="campaign" className="relative z-10 py-10 sm:py-14">
      {/* Seamless Infinite Champagne Marquee (LTR track prevents RTL flex offset gap) */}
      <div
        dir="ltr"
        className="relative overflow-hidden border-y border-[#E5B887]/16 bg-[#110C0E]/80 py-3.5 mb-14 sm:mb-20"
      >
        <div className="animate-marquee-seamless">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0 items-center gap-10 pr-10">
              {MARQUEE_ITEMS.map((item, idx) => (
                <span
                  key={`${half}-${idx}`}
                  className="inline-flex items-center gap-10 whitespace-nowrap text-xs sm:text-sm tracking-wide text-[#E5B887]/82"
                >
                  <span
                    dir={/[A-Z]/.test(item) ? 'ltr' : 'rtl'}
                    className={
                      /[A-Z]/.test(item)
                        ? 'font-latin tracking-[0.34em] text-[#F6DFC1]/78'
                        : 'font-medium'
                    }
                  >
                    {item}
                  </span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#E5B887]/60" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Separate GSAP reveal wrapper from Framer Motion 3D tilt container */}
      <div
        data-gsap-reveal
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        style={{ perspective: 1400 }}
      >
        <motion.div
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            mx.set((e.clientX - r.left) / r.width - 0.5);
            my.set((e.clientY - r.top) / r.height - 0.5);
          }}
          onMouseLeave={() => {
            mx.set(0);
            my.set(0);
          }}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="relative overflow-hidden rounded-3xl border border-[#E5B887]/28 bg-[#140F11] shadow-[0_32px_95px_rgba(0,0,0,0.68)]"
        >
          <motion.div style={{ x: imgX, y: imgY, scale: 1.08 }} className="absolute inset-0">
            <SmartImage
              src={EDITORIAL_IMAGES.campaignBanner}
              fallbackSrcs={[EDITORIAL_IMAGES.campaignFallback]}
              fallbackTitle="MAHORA"
              fallbackSubtitle="L'OR COLLECTION"
              alt="کمپین عکاسی لوکس ماهورا"
              wrapperClassName="w-full h-full"
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Silk dark vignette */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#0B090A]/94 via-[#0B090A]/68 to-[#0B090A]/22" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_50%,rgba(229,184,135,0.2),transparent_55%)]" />

          {/* Delicate inner frame border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-2xl border border-[#E5B887]/14"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-7 py-14 sm:px-12 sm:py-20 lg:px-16">
            <div className="lg:col-span-7 text-right">
              <div className="inline-flex items-center gap-2 text-xs text-[#E5B887] tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span className="font-latin tracking-[0.35em] uppercase">
                  Limited Seasonal Edition
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-snug text-[#F5EFE8]">
                مجموعه «نور و ابریشم» —{' '}
                <span className="gold-text">۱۰٪ امتیاز ویژه اولین سفارش</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm sm:text-base leading-8 text-[#E4D7C9]/84">
                هر شیشه ماهورا در کارگاه‌های گراس و میلان با دست بازبینی شده و در هاردباکس
                مخملی با روبان شامپاینی و مهر مومی اختصاصی برای شما ارسال می‌شود.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#catalog"
                  data-magnetic
                  className="shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                >
                  <span className="relative z-10">خرید از کلکسیون ویژه</span>
                  <ArrowLeft className="relative z-10 w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-[#F6DFC1] hover:border-[#E5B887]/65 transition-colors"
                >
                  <span>کد هدیه:</span>
                  <span className="font-latin font-bold tracking-[0.22em] text-[#E5B887]">
                    MAHORA10
                  </span>
                  {copied ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                      <Check className="w-3.5 h-3.5" />
                      کپی شد
                    </span>
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#B3A498]" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
