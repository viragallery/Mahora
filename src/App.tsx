import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { Preloader } from './components/Preloader';
import { MagneticCursor } from './components/MagneticCursor';
import { AmbientParticles } from './components/AmbientParticles';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { EditorialBanner } from './components/EditorialBanner';
import { SignatureRitualSection } from './components/SignatureRitualSection';
import { CatalogSection } from './components/CatalogSection';
import { AtelierSections } from './components/AtelierSections';
import { StudioViewModal } from './components/StudioViewModal';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { FlyToCartLayer, type FlyingItem } from './components/FlyToCartLayer';
import { PRODUCTS, type CategoryId, type Product, type SceneFocusId } from './data/products';

gsap.registerPlugin(ScrollTrigger);

const CART_STORAGE_KEY = 'mahora_luxury_cart_v1';
const WISHLIST_STORAGE_KEY = 'mahora_luxury_wishlist_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{ id: string; quantity: number }>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.id);
        if (!product || entry.quantity <= 0) return null;
        return { product, quantity: Math.min(20, entry.quantity) };
      })
      .filter((x): x is CartItem => Boolean(x));
  } catch {
    return [];
  }
}

function loadInitialWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function App() {
  const [introDone, setIntroDone] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [wishlistIds, setWishlistIds] = useState<string[]>(loadInitialWishlist);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(0);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [externalSceneFocus, setExternalSceneFocus] = useState<SceneFocusId | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const cartButtonRef = useRef<HTMLButtonElement | null>(null);
  const flyIdRef = useRef(1);
  const toastTimerRef = useRef<number>(0);

  // Persist cart & wishlist
  useEffect(() => {
    try {
      const compact = cart.map((i) => ({ id: i.product.id, quantity: i.quantity }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  // GSAP ScrollTrigger cinematic reveals across lower sections (initialized cleanly on mount)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]');
      targets.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.88,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (introDone) {
      ScrollTrigger.refresh();
    }
  }, [introDone]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const triggerFlyAnimation = useCallback((image: string, sourceEl?: HTMLElement | null) => {
    const target = cartButtonRef.current;
    if (!sourceEl || !target) return;
    const s = sourceEl.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const id = flyIdRef.current++;
    setFlyingItems((prev) => [
      ...prev,
      {
        id,
        image,
        startX: s.left + s.width / 2,
        startY: s.top + s.height / 2,
        endX: t.left + t.width / 2,
        endY: t.top + t.height / 2,
      },
    ]);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, quantity = 1, sourceEl?: HTMLElement | null) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
              : i
          );
        }
        return [...prev, { product, quantity }];
      });

      triggerFlyAnimation(product.image, sourceEl);
      window.setTimeout(() => setCartPulse((p) => p + 1), sourceEl ? 560 : 0);
      showToast(`«${product.nameFa}» به سبد خرید افزوده شد.`);
    },
    [showToast, triggerFlyAnimation]
  );

  const handleQuickAdd = useCallback(
    (product: Product, sourceEl?: HTMLElement | null) => {
      handleAddToCart(product, 1, sourceEl);
    },
    [handleAddToCart]
  );

  const handleAddBundle = useCallback(
    (products: Product[], sourceEl?: HTMLElement | null) => {
      if (products.length === 0) return;
      setCart((prev) => {
        let next = [...prev];
        for (const p of products) {
          const idx = next.findIndex((i) => i.product.id === p.id);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantity: Math.min(20, next[idx].quantity + 1),
            };
          } else {
            next = [...next, { product: p, quantity: 1 }];
          }
        }
        return next;
      });
      triggerFlyAnimation(products[0].image, sourceEl);
      window.setTimeout(() => setCartPulse((p) => p + 1), sourceEl ? 560 : 0);
      showToast('سه محصول روتین انتخابی به سبد خرید افزوده شدند.');
    },
    [showToast, triggerFlyAnimation]
  );

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const product = PRODUCTS.find((p) => p.id === productId);
        if (product) {
          showToast(
            exists
              ? `«${product.nameFa}» از برگزیده‌ها حذف شد.`
              : `«${product.nameFa}» به برگزیده‌ها افزوده شد.`
          );
        }
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const handleViewIn3D = useCallback((sceneKey: Exclude<SceneFocusId, 'overview'>) => {
    setExternalSceneFocus(sceneKey);
    document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleExternalFocusConsumed = useCallback(() => {
    setExternalSceneFocus(null);
  }, []);

  const handleUpdateQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handleFlyDone = useCallback((id: number) => {
    setFlyingItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handlePreloaderDone = useCallback(() => {
    setIntroDone(true);
  }, []);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div dir="rtl" className="relative min-h-screen bg-[#0B090A] text-[#F5EFE8]">
      {/* Subtle luxury film grain */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Cinematic ~2s Preloader with converging golden particles & curtain reveal */}
      <Preloader onComplete={handlePreloaderDone} />

      {/* Custom Magnetic Cursor (desktop pointer:fine only) */}
      <MagneticCursor />

      {/* Soft ambient golden dust across the page */}
      <AmbientParticles />

      {/* Sticky Frosted-Glass Header */}
      <Header
        cartCount={totalCount}
        wishlistCount={wishlistIds.length}
        cartPulse={cartPulse}
        cartButtonRef={cartButtonRef}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onInspectProduct={setInspectedProduct}
      />

      <main>
        {/* Interactive Three.js 3D Atelier Hero */}
        <HeroSection
          ready={introDone}
          externalFocus={externalSceneFocus}
          onExternalFocusConsumed={handleExternalFocusConsumed}
          onInspectProduct={setInspectedProduct}
          onAddToCart={handleQuickAdd}
        />

        {/* Editorial Marquee & 3D-Tilt Campaign Showcase */}
        <EditorialBanner />

        {/* Interactive Olfactory & Skincare Ritual Concierge */}
        <SignatureRitualSection
          onInspectProduct={setInspectedProduct}
          onAddToCart={handleQuickAdd}
          onAddBundle={handleAddBundle}
        />

        {/* Live-Filtered Luxury Product Catalog (16 real Pexels products) */}
        <CatalogSection
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onInspectProduct={setInspectedProduct}
          onAddToCart={handleQuickAdd}
        />

        {/* Brand Philosophy, Testimonials, Newsletter & Footer */}
        <AtelierSections onSelectCategory={setActiveCategory} />
      </main>

      {/* Interactive Product Studio View (Pixel-Exact Optical Loupe + 3 Lighting Modes) */}
      <StudioViewModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={handleAddToCart}
        onViewIn3D={handleViewIn3D}
      />

      {/* Slide-Over Shopping Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClear={handleClearCart}
      />

      {/* Fly-to-Cart Arc Animation Layer */}
      <FlyToCartLayer items={flyingItems} onDone={handleFlyDone} />

      {/* Subtle Luxury Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="fixed bottom-6 right-1/2 translate-x-1/2 z-[90] glass-panel flex items-center gap-2.5 rounded-full border-[#E5B887]/40 px-5 py-2.5 text-xs sm:text-sm text-[#F6DFC1] shadow-[0_14px_40px_rgba(0,0,0,0.65)] whitespace-nowrap"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E5B887] text-[#140E0C]">
              <Check className="w-3 h-3" />
            </span>
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
