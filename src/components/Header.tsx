import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { MahoraLogo } from './MahoraLogo';
import { PRODUCTS, type Product } from '../data/products';
import { formatToman, toPersianDigits } from '../utils/format';
import { SmartImage } from './SmartImage';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  cartPulse: number;
  cartButtonRef: React.RefObject<HTMLButtonElement | null>;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onInspectProduct: (product: Product) => void;
}

const NAV_LINKS = [
  { label: 'آتلیه سه‌بعدی', href: '#hero' },
  { label: 'آیین زیبایی', href: '#ritual' },
  { label: 'کلکسیون', href: '#catalog' },
  { label: 'فلسفه ماهورا', href: '#atelier' },
  { label: 'دیدگاه‌ها', href: '#reviews' },
];

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  wishlistCount,
  cartPulse,
  cartButtonRef,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onInspectProduct,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
      }
      if (
        e.key === '/' &&
        !searchOpen &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const instantResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.nameFa.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled ? 'py-2.5' : 'py-4'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between rounded-2xl px-4 sm:px-6 py-2.5 transition-all duration-500 ${
              scrolled
                ? 'glass-panel border-[#E5B887]/28 shadow-[0_16px_44px_rgba(0,0,0,0.6)]'
                : 'bg-[#0B090A]/42 backdrop-blur-md border border-[#E5B887]/14'
            }`}
          >
            {/* Brand Logo */}
            <a href="#hero" data-magnetic aria-label="صفحه اصلی ماهورا">
              <MahoraLogo variant="full" size="sm" />
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="منوی اصلی">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="group relative text-sm font-medium text-[#F5EFE8]/84 hover:text-[#F6DFC1] transition-colors"
                >
                  {link.label}
                  <span className="absolute -bottom-1 right-0 h-[1px] w-0 bg-gradient-to-l from-[#E5B887] to-[#C9937A] transition-all duration-300 group-hover:w-full" />
                </a>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                data-magnetic
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="جستجوی آنی محصولات"
                title="جستجو (/)"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5B887]/22 bg-[#140F11]/65 text-[#F5EFE8]/85 hover:border-[#E5B887]/65 hover:text-[#F6DFC1] transition-all"
              >
                {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              </button>

              {wishlistCount > 0 && (
                <a
                  href="#catalog"
                  data-magnetic
                  aria-label="محصولات برگزیده"
                  className="hidden sm:flex h-10 items-center gap-1.5 rounded-full border border-[#E5B887]/24 bg-[#140F11]/65 px-3 text-xs text-[#F6DFC1] hover:border-[#E5B887]/65 transition-all"
                >
                  <Heart className="w-3.5 h-3.5 fill-[#E5B887] text-[#E5B887]" />
                  <span>{toPersianDigits(wishlistCount)}</span>
                </a>
              )}

              <motion.button
                ref={cartButtonRef}
                type="button"
                data-magnetic
                onClick={onOpenCart}
                aria-label="سبد خرید"
                animate={cartPulse > 0 ? { scale: [1, 1.14, 1] } : { scale: 1 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-10 items-center gap-2 rounded-full border border-[#E5B887]/35 bg-[#191214]/80 px-3.5 sm:px-4 text-xs sm:text-sm font-medium text-[#F6DFC1] hover:border-[#E5B887]/80 hover:bg-[#E5B887]/12 transition-colors"
              >
                {cartPulse > 0 && (
                  <motion.span
                    key={cartPulse}
                    aria-hidden="true"
                    initial={{ opacity: 0.75, scale: 1 }}
                    animate={{ opacity: 0, scale: 1.45 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#F6DFC1]"
                  />
                )}
                <ShoppingBag className="w-4 h-4 text-[#E5B887]" />
                <span className="hidden sm:inline">سبد خرید</span>
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#F1D3AC] to-[#C9937A] px-1 text-[11px] font-bold text-[#140E0C]"
                  >
                    {toPersianDigits(cartCount)}
                  </motion.span>
                </AnimatePresence>
              </motion.button>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="باز کردن منو"
                className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#E5B887]/22 bg-[#140F11]/65 text-[#F5EFE8]/85"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Expandable Instant Search Panel */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="mt-2.5 glass-panel rounded-2xl p-4 sm:p-5"
              >
                <div className="relative flex items-center">
                  <Search className="absolute right-4 w-4 h-4 text-[#E5B887]" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="جستجو در عطرها، سرم‌ها، رژلب و پک‌های هدیه…"
                    className="w-full rounded-xl border border-[#E5B887]/25 bg-[#0B090A]/80 py-3 pr-11 pl-10 text-sm text-[#F5EFE8] placeholder:text-[#B3A498]/70 focus:border-[#E5B887]/70 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      className="absolute left-3 text-[#B3A498] hover:text-[#F6DFC1]"
                      aria-label="پاک کردن جستجو"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="mt-3.5">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-[#B3A498]">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-[#E5B887]" />
                      {searchQuery.trim() ? 'نتایج آنی' : 'پیشنهادهای منتخب ماهورا'}
                    </span>
                    <a
                      href="#catalog"
                      onClick={() => setSearchOpen(false)}
                      className="text-[#E5B887] hover:underline"
                    >
                      مشاهده همه در کلکسیون
                    </a>
                  </div>

                  {instantResults.length === 0 ? (
                    <p className="py-5 text-center text-sm text-[#B3A498]">
                      محصولی با این عبارت یافت نشد.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {instantResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onInspectProduct(item);
                            setSearchOpen(false);
                          }}
                          className="flex items-center gap-3 rounded-xl border border-[#E5B887]/12 bg-[#0F0B0D]/65 p-2 text-right hover:border-[#E5B887]/45 hover:bg-[#E5B887]/8 transition-all"
                        >
                          <SmartImage
                            src={item.image}
                            fallbackSrcs={item.fallbackImages}
                            fallbackTitle="MAHORA"
                            alt={item.nameFa}
                            wrapperClassName="w-12 h-14 rounded-lg shrink-0"
                            className="w-full h-full object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[#F5EFE8]">
                              {item.nameFa}
                            </p>
                            <p className="text-[11px] text-[#B3A498]">{item.categoryLabel}</p>
                            <p className="text-xs font-semibold text-[#E5B887] mt-0.5">
                              {formatToman(item.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-[61] w-72 max-w-[85vw] glass-panel border-l border-[#E5B887]/25 p-6 flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between pb-5 border-b border-[#E5B887]/15">
                <MahoraLogo variant="full" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="بستن منو"
                  className="h-9 w-9 flex items-center justify-center rounded-full border border-[#E5B887]/25 text-[#F5EFE8]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-4 py-3 text-base font-medium text-[#F5EFE8]/90 hover:bg-[#E5B887]/10 hover:text-[#F6DFC1] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              <div className="mt-auto pt-6 border-t border-[#E5B887]/15 text-xs text-[#B3A498] leading-relaxed">
                <p className="text-[#E5B887] font-medium mb-1">کد هدیه اولین خرید</p>
                <p>
                  با وارد کردن کد{' '}
                  <span className="font-latin tracking-widest text-[#F6DFC1]">MAHORA10</span> از ۱۰٪
                  امتیاز ویژه بهره‌مند شوید.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
