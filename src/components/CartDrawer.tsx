import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, type Product } from '../data/products';
import { formatToman, toPersianDigits } from '../utils/format';
import { SmartImage } from './SmartImage';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [giftWrap, setGiftWrap] = useState(true);
  const [giftNote, setGiftNote] = useState('');
  const [checkedOut, setCheckedOut] = useState(false);

  const handleClose = useCallback(() => {
    setCheckedOut(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, handleClose]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 180000;
  const total = afterDiscount + shipping;
  const freeShipProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const applyCodeValue = (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (code === 'MAHORA10') {
      setPromoInput('MAHORA10');
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('کد تخفیف معتبر نیست. کد MAHORA10 را انتخاب کنید.');
    }
  };

  const applyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    applyCodeValue(promoInput);
  };

  const handleCheckout = () => {
    setCheckedOut(true);
    window.setTimeout(() => {
      onClear();
      setPromoApplied(false);
      setPromoInput('');
      setGiftNote('');
    }, 320);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 left-0 z-[71] flex w-full max-w-md flex-col border-r border-[#E5B887]/25 bg-[#110C0E]/96 backdrop-blur-xl shadow-[20px_0_80px_rgba(0,0,0,0.75)]"
            aria-label="سبد خرید"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5B887]/15 px-6 py-4.5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#E5B887]" />
                <h2 className="text-lg font-bold text-[#F5EFE8]">سبد خرید شما</h2>
                <span className="rounded-full bg-[#E5B887]/15 px-2.5 py-0.5 text-xs font-semibold text-[#F6DFC1]">
                  {toPersianDigits(items.reduce((s, i) => s + i.quantity, 0))} کالا
                </span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="بستن سبد خرید"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5B887]/25 text-[#F5EFE8] hover:border-[#E5B887]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free shipping meter */}
            {!checkedOut && items.length > 0 && (
              <div className="border-b border-[#E5B887]/12 bg-[#181114]/75 px-6 py-3.5">
                <div className="flex items-center justify-between text-xs text-[#E4D7C9]/85 mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#E5B887]" />
                    {remainingForFree === 0
                      ? 'تبریک! ارسال VIP اختصاصی شما رایگان شد.'
                      : `${formatToman(remainingForFree)} تا ارسال رایگان VIP`}
                  </span>
                  <span className="text-[#E5B887]">
                    {toPersianDigits(Math.round(freeShipProgress))}٪
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5B887]/12">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-l from-[#F1D3AC] to-[#C9937A]"
                    initial={false}
                    animate={{ width: `${freeShipProgress}%` }}
                    transition={{ duration: 0.45 }}
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {checkedOut ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex h-full flex-col items-center justify-center text-center py-12"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5B887]/15 border border-[#E5B887]/40 text-[#E5B887]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-[#F5EFE8]">
                    سفارش شما با شکوه ثبت شد
                  </h3>
                  <p className="mt-2.5 max-w-xs text-sm leading-7 text-[#C8B9AB]">
                    سپاس از انتخاب خانه زیبایی ماهورا. بسته شما با روبان ابریشمی و مهر مومی طلایی
                    آماده‌سازی و ارسال خواهد شد.
                  </p>
                  <p className="mt-4 rounded-full border border-[#E5B887]/25 bg-[#191214] px-4 py-1.5 text-xs text-[#E5B887]">
                    کد پیگیری: <span className="font-latin tracking-widest">MH-84920</span>
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="shimmer-btn mt-7 rounded-full px-7 py-3 text-sm font-bold"
                  >
                    <span className="relative z-10">ادامه گشت‌وگذار</span>
                  </button>
                </motion.div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E5B887]/20 bg-[#191214] text-[#E5B887]/70">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <p className="mt-5 text-base font-semibold text-[#F5EFE8]">
                    سبد خرید شما هنوز خالی است
                  </p>
                  <p className="mt-2 text-xs text-[#B3A498] max-w-xs leading-6">
                    از میان عطرهای نیش، سرم‌های طلایی و پک‌های هدیه ماهورا انتخاب کنید.
                  </p>
                  <a
                    href="#catalog"
                    onClick={handleClose}
                    className="shimmer-outline mt-6 rounded-full px-6 py-2.5 text-xs font-medium"
                  >
                    مشاهده کلکسیون
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  <ul className="space-y-3.5">
                    <AnimatePresence initial={false}>
                      {items.map(({ product, quantity }) => (
                        <motion.li
                          key={product.id}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -30, height: 0 }}
                          className="flex gap-3.5 rounded-2xl border border-[#E5B887]/14 bg-[#181114]/75 p-3"
                        >
                          <SmartImage
                            src={product.image}
                            fallbackSrcs={product.fallbackImages}
                            alt={product.nameFa}
                            wrapperClassName="w-20 h-24 rounded-xl shrink-0"
                            className="w-full h-full object-cover"
                          />
                          <div className="flex flex-1 flex-col min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-bold text-[#F5EFE8] leading-5 line-clamp-2">
                                {product.nameFa}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemove(product.id)}
                                aria-label="حذف از سبد"
                                className="text-[#B3A498]/70 hover:text-rose-400 transition-colors p-0.5"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-[11px] text-[#B3A498] mt-0.5">{product.volume}</p>

                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="inline-flex items-center rounded-full border border-[#E5B887]/20 bg-[#0B090A]/70 p-0.5">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(product.id, -1)}
                                  aria-label="کاهش"
                                  className="flex h-6 w-6 items-center justify-center rounded-full text-[#F5EFE8] hover:bg-[#E5B887]/15"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-7 text-center text-xs font-bold text-[#F6DFC1]">
                                  {toPersianDigits(quantity)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(product.id, 1)}
                                  aria-label="افزایش"
                                  className="flex h-6 w-6 items-center justify-center rounded-full text-[#F5EFE8] hover:bg-[#E5B887]/15"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                              <span className="text-xs sm:text-sm font-bold text-[#E5B887]">
                                {formatToman(product.price * quantity)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>

                  {/* Complimentary Royal Gift Wrapping */}
                  <div className="rounded-2xl border border-[#E5B887]/18 bg-[#161013]/80 p-3.5">
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F6DFC1]">
                        <Gift className="w-4 h-4 text-[#E5B887]" />
                        بسته‌بندی هدیه سلطنتی با مهر مومی (رایگان)
                      </span>
                      <input
                        type="checkbox"
                        checked={giftWrap}
                        onChange={(e) => setGiftWrap(e.target.checked)}
                        className="h-4 w-4 accent-[#E5B887] rounded"
                      />
                    </label>
                    {giftWrap && (
                      <input
                        type="text"
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                        placeholder="متن دلخواه روی کارت خطاطی‌شده هدیه (اختیاری)…"
                        className="mt-2.5 w-full rounded-xl border border-[#E5B887]/18 bg-[#0B090A]/70 px-3 py-2 text-xs text-[#F5EFE8] placeholder:text-[#B3A498]/60 focus:border-[#E5B887]/60 focus:outline-none"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer totals */}
            {!checkedOut && items.length > 0 && (
              <div className="border-t border-[#E5B887]/18 bg-[#0E0A0C] px-6 py-4.5 space-y-3.5">
                {/* Promo code + one-tap MAHORA10 chip */}
                <div>
                  <form onSubmit={applyPromo} className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#E5B887]/70" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="کد تخفیف…"
                        className="w-full rounded-full border border-[#E5B887]/22 bg-[#161012] py-2 pr-9 pl-3 text-xs text-[#F5EFE8] placeholder:text-[#B3A498]/60 focus:border-[#E5B887]/65 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-full border border-[#E5B887]/40 px-4 py-2 text-xs font-medium text-[#F6DFC1] hover:bg-[#E5B887]/12 transition-colors"
                    >
                      اعمال
                    </button>
                  </form>

                  {!promoApplied && (
                    <button
                      type="button"
                      onClick={() => applyCodeValue('MAHORA10')}
                      className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#E5B887] hover:text-[#F6DFC1] transition-colors"
                    >
                      <span>اعمال سریع کد هدیه ۱۰٪ اولین خرید:</span>
                      <span className="font-latin font-bold tracking-widest underline">
                        MAHORA10
                      </span>
                    </button>
                  )}
                  {promoError && <p className="mt-1 text-[11px] text-rose-400">{promoError}</p>}
                  {promoApplied && (
                    <p className="mt-1.5 text-[11px] text-emerald-400">
                      کد تخفیف ۱۰٪ ماهورا با موفقیت اعمال شد.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-[#C8B9AB]">
                  <div className="flex justify-between">
                    <span>جمع جزء</span>
                    <span>{formatToman(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>تخفیف ویژه ماهورا (۱۰٪)</span>
                      <span>− {formatToman(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>هزینه ارسال اکسپرس</span>
                    <span>{shipping === 0 ? 'رایگان' : formatToman(shipping)}</span>
                  </div>
                  <div className="gold-divider my-2" />
                  <div className="flex items-center justify-between text-sm font-bold text-[#F5EFE8]">
                    <span>مبلغ قابل پرداخت</span>
                    <span className="text-base gold-text">{formatToman(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="shimmer-btn w-full rounded-full py-3.5 text-sm font-bold"
                >
                  <span className="relative z-10">تکمیل سفارش و پرداخت</span>
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
