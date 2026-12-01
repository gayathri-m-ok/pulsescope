'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { mobileReveal, useIsDesktop } from '@/hooks/useIsDesktop';
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, useMotionValue, type MotionValue } from 'framer-motion';
import {
  X,
  Mail,
  Phone,
  MapPin,
  Loader2,
  CheckCircle2,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react';

import {
  BRAND_PRODUCTS,
  FLASH_SALE_ITEMS,
  FLASH_HASHTAGS,
  STUDIO,
  submitToGoogleSheets,
} from '@/data/mockData';

import Vessel from './Vessel';
import ProductBottle3D from './ProductBottle3D';
/* ---------------------------------------------
   Animated metric counter
--------------------------------------------- */

function Count({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const rm = useReducedMotion();

  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;

    if (rm) {
      setN(to);
      return;
    }

    const start = performance.now();
    let raf = 0;

    const tick = (t: number) => {
      const progress = Math.min((t - start) / 1600, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setN(Math.round(to * eased));

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [inView, to, rm]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}



type BentoTile = { id: number; src: string; caption: string; className: string };

function BentoImageCard({ tile, onOpen, reducedMotion }: { tile: BentoTile; onOpen: (tile: BentoTile) => void; reducedMotion: boolean | null }) {
  const rotateXValue = useMotionValue(0);
  const rotateYValue = useMotionValue(0);
  const rotateX = useSpring(rotateXValue, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(rotateYValue, { stiffness: 180, damping: 22 });
  const [imageSrc, setImageSrc] = useState(tile.src);
  const resetTilt = () => { rotateXValue.set(0); rotateYValue.set(0); };
  return (
    <motion.button type="button" aria-label={`View gallery image ${tile.id}`} onClick={() => onOpen(tile)}
      onMouseMove={(event) => { if (reducedMotion) return; const rect = event.currentTarget.getBoundingClientRect(); const x=(event.clientX-rect.left)/rect.width; const y=(event.clientY-rect.top)/rect.height; rotateXValue.set((0.5-y)*8); rotateYValue.set((x-0.5)*8); }}
      onMouseLeave={resetTilt} onBlur={resetTilt} whileTap={{ scale: 0.97 }}
      className={`${tile.className} group relative block overflow-hidden rounded-[20px] sm:rounded-[24px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9B8067]`}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
    >
      <motion.img src={imageSrc} onError={() => setImageSrc('/hero-stage.png')} alt={tile.caption} className="h-full w-full object-cover" whileHover={reducedMotion ? undefined : { scale: 1.03 }} transition={{ duration: 0.5 }} />
    </motion.button>
  );
}

/* ---------------------------------------------
   Storefront metrics
--------------------------------------------- */

const METRICS = [
  { to: 500, s: '+', l: 'Formulations' },
  { to: 98, s: '%+', l: 'Satisfied Customers' },
  { to: 2, s: '+', l: 'Years R&D' },
  { to: 2, s: 'M+', l: 'Global Customers' },
];

/* ---------------------------------------------
   Main Mode B modal
--------------------------------------------- */

export default function ModeBModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useBodyScrollLock();

  useEffect(() => {
    setMounted(true);

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return mounted
    ? createPortal(<ModeBContent onClose={onClose} />, document.body)
    : null;
}

type BagItem = {
  id: string;
  name: string;
  price: number;
  subtitle: string;
  qty: number;
  isArchive?: boolean;
};

type StageProduct = (typeof BRAND_PRODUCTS)[number];

function ProductStageCard({
  p,
  step,
  title,
  price,
  y,
  opacity,
  onAdd,
  onQuick,
  eager = false,
}: {
  p: StageProduct;
  step: number;
  title: string;
  price: string;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  onAdd: () => void;
  onQuick: () => void;
  eager?: boolean;
}) {
  return (
    <motion.article
      style={{ y, opacity }}
      className="flex h-full min-w-0 flex-col justify-between overflow-hidden max-lg:!opacity-100 max-lg:!transform-none rounded-[26px] border border-[#E4D8CA] bg-[#FBF8F3] p-3 shadow-[0_18px_40px_-20px_rgba(46,36,31,0.16)] sm:p-4"
    >
      {/* Pure stone-pebble stage: no overlays on the backdrop */}
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl border border-[#D4C4B4] bg-[#9CAF88] lg:aspect-[2/1]">
        <img src="/stages/product-pedestal-bg.png" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center" />
        <ProductBottle3D type={p.type} name={p.name} c1={p.c1} c2={p.c2} ingredients={p.ingredients} eager={eager} className="relative z-10 h-full w-full" />
        <span aria-hidden className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 rounded-full border border-[#302722]/15 bg-[#FBF8F3]/85 px-2.5 py-1 text-[10px] font-medium text-[#302722] backdrop-blur-sm lg:hidden">↻ Drag 360°</span>
        <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full border border-[#D8B8AC] bg-[#FAF3EE]/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8C4A32] shadow-[0_1px_2px_rgba(46,36,31,0.08)] backdrop-blur-sm">
          Bestseller
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A85D40]">STEP 0{step} · AURELIA BOTANICS</p>
        <div className="mt-1 flex items-start justify-between gap-2">
          <h3 className="min-w-0 font-serif text-2xl font-medium leading-tight text-[#302722] sm:text-[1.6rem]">{title}</h3>
          <span className="shrink-0 font-serif text-lg text-[#302722] sm:text-xl">${price}</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#5E5248] sm:text-sm">{p.tagline}{p.sensory ? ` ${p.sensory}` : ''}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {p.ingredients.slice(0, 3).map((ingredient) => (
            <span key={ingredient} className="rounded-full border border-[#C9D7C5] bg-[#E5ECE3] px-2.5 py-1 text-[10px] font-medium text-[#3F523E]">{ingredient}</span>
          ))}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#E3D6C9] pt-3">
          <button type="button" onClick={onAdd} className="rounded-full border border-[#2E241F] px-4 py-2 text-xs font-medium text-[#2E241F] transition hover:bg-[#2E241F] hover:text-white max-lg:min-h-[44px]">Add to Bag</button>
          <button type="button" onClick={onQuick} className="rounded-full bg-[#2E241F] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#4A3B33] max-lg:min-h-[44px]">Quick Checkout</button>
        </div>
      </div>
    </motion.article>
  );
}

function ModeBContent({ onClose }: { onClose: () => void }) {
  const rm = useReducedMotion();
  const isDesktop = useIsDesktop();
  const ref = useRef<HTMLDivElement>(null);
  const aboutSectionRef = useRef<HTMLDivElement>(null);
  const productsStageARef = useRef<HTMLElement>(null);
  const productsStageBRef = useRef<HTMLElement>(null);
  const [selectedTile, setSelectedTile] = useState(null as BentoTile | null);
  const [bag, setBag] = useState([] as BagItem[]);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('bag' as 'bag' | 'checkout' | 'done');
  const [paymentMethod, setPaymentMethod] = useState('cod' as 'cod' | 'card');
  const totalItems = bag.reduce((total, item) => total + item.qty, 0);
  const subtotal = bag.reduce((total, item) => total + item.price * item.qty, 0);

  const addToBag = (item: Omit<BagItem, 'qty'>) => {
    setBag((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      if (existing) {
        return current.map((entry) =>
          entry.id === item.id ? { ...entry, qty: entry.qty + 1 } : entry
        );
      }
      return [...current, { ...item, qty: 1 }];
    });
  };

  const changeBagQuantity = (id: string, delta: number) => {
    setBag((current) =>
      current
        .map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item)
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromBag = (id: string) => {
    setBag((current) => current.filter((item) => item.id !== id));
  };

  const openBag = () => {
    setCheckoutStep('bag');
    setBagOpen(true);
  };

  const { scrollYProgress: aboutRawProgress } = useScroll({ container: ref, target: aboutSectionRef, offset: ['start end', 'end end'] });
  const aboutProgress = useSpring(aboutRawProgress, { stiffness: 90, damping: 24, mass: 0.6 });
  // One floating wordmark travels from the left editorial column to Tile 01.
  // Tile 01's own lettering fades in at the same time the floating mark fades out.
  const brandX = useTransform(aboutProgress, [0, 0.35, 0.65, 1], ['0%', '0%', '115%', '115%']);
  const brandY = useTransform(aboutProgress, [0, 0.35, 0.65, 1], ['8%', '0%', '-18%', '-18%']);
  const brandOpacity = useTransform(aboutProgress, [0, 0.12, 0.35, 0.52, 0.65, 0.8], [0, 1, 1, 0.55, 0, 0]);
  const aboutCopyOpacity = useTransform(aboutProgress, [0.05, 0.22, 0.4, 0.72], [0, 1, 1, 1]);
  const brandScale = useTransform(aboutProgress, [0, 0.35, 0.65, 1], [0.9, 1, 0.62, 0.62]);
  const tileBrandOpacity = useTransform(aboutProgress, [0.42, 0.55, 0.65, 0.82], [0, 0.4, 1, 1]);
  const rmMotion = rm;
  const aboutSheetY = useTransform(aboutProgress, [0, 1], rm ? ['0%', '0%'] : ['3%', '0%']);
  const aboutHeaderOpacity = useTransform(aboutProgress, [0.08, 0.24, 0.46], [0, 1, 1]);
  const centerCardY = useTransform(aboutProgress, [0.22, 0.40], rm ? [0, 0] : [90, 0]);
  const centerCardOpacity = useTransform(aboutProgress, [0.22, 0.34], [0, 1]);
  const innerCardsY = useTransform(aboutProgress, [0.40, 0.58], rm ? [0, 0] : [90, 0]);
  const innerCardsOpacity = useTransform(aboutProgress, [0.40, 0.52], [0, 1]);
  const outerCardsY = useTransform(aboutProgress, [0.58, 0.76], rm ? [0, 0] : [90, 0]);
  const outerCardsOpacity = useTransform(aboutProgress, [0.58, 0.70], [0, 1]);
  const purityOpacity = useTransform(aboutProgress, [0.68, 0.82], [0, 1]);

  // Product ritual stages: all motion hooks stay at ModeBContent's top level.
  const { scrollYProgress: productsStageAProgressRaw } = useScroll({ container: ref, target: productsStageARef, offset: ['start end', 'end end'] });
  const productsStageAProgress = useSpring(productsStageAProgressRaw, { stiffness: 90, damping: 25, mass: 0.65 });
  const stageASheetY = useTransform(productsStageAProgress, [0.06, 0.26], rm ? ['0%', '0%'] : ['3%', '0%']);
  const stageAHeaderY = useTransform(productsStageAProgress, [0.06, 0.26], rm ? [0, 0] : [22, 0]);
  const stageAHeaderOpacity = useTransform(productsStageAProgress, [0.06, 0.18, 0.26], [0, 1, 1]);
  const stageAProduct1Y = useTransform(productsStageAProgress, [0.26, 0.52], rm ? [0, 0] : [32, 0]);
  const stageAProduct1Opacity = useTransform(productsStageAProgress, [0.26, 0.40, 0.52], [0, 1, 1]);
  const stageAProduct2Y = useTransform(productsStageAProgress, [0.52, 0.78], rm ? [0, 0] : [32, 0]);
  const stageAProduct2Opacity = useTransform(productsStageAProgress, [0.52, 0.66, 0.78], [0, 1, 1]);

  const { scrollYProgress: productsStageBProgressRaw } = useScroll({ container: ref, target: productsStageBRef, offset: ['start end', 'end end'] });
  const productsStageBProgress = useSpring(productsStageBProgressRaw, { stiffness: 90, damping: 25, mass: 0.65 });
  const stageBSheetY = useTransform(productsStageBProgress, [0.06, 0.26], rm ? ['0%', '0%'] : ['3%', '0%']);
  const stageBHeaderY = useTransform(productsStageBProgress, [0.06, 0.26], rm ? [0, 0] : [22, 0]);
  const stageBHeaderOpacity = useTransform(productsStageBProgress, [0.06, 0.18, 0.26], [0, 1, 1]);
  const stageBProduct1Y = useTransform(productsStageBProgress, [0.26, 0.52], rm ? [0, 0] : [32, 0]);
  const stageBProduct1Opacity = useTransform(productsStageBProgress, [0.26, 0.40, 0.52], [0, 1, 1]);
  const stageBProduct2Y = useTransform(productsStageBProgress, [0.52, 0.78], rm ? [0, 0] : [32, 0]);
  const stageBProduct2Opacity = useTransform(productsStageBProgress, [0.52, 0.66, 0.78], [0, 1, 1]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    product: BRAND_PRODUCTS[0].short,
    message: '',
  });

  const [state, setState] = useState<
    'idle' | 'loading' | 'done' | 'error'
  >('idle');

  /* ---------------------------------------------
     Smooth section navigation
  --------------------------------------------- */

  const scrollToSection = (id: string) => {
    const target = ref.current?.querySelector(`#${id}`);

    target?.scrollIntoView({
      behavior: rm ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  /* ---------------------------------------------
     Form submission
  --------------------------------------------- */

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState('loading');

    try {
      const result = await submitToGoogleSheets({
        type: 'STUDIO_INQUIRY',
        mode: 'B',
        ...form,
      });

      setState(result.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  };

  /* ---------------------------------------------
     Shared styling
  --------------------------------------------- */

  const sectionTitle =
    'font-serif text-4xl tracking-tight text-[#302722] sm:text-5xl';

  const sectionDescription =
    'mt-4 max-w-xl text-sm leading-7 text-[#766B61] sm:text-base';

  const warmCard =
    'rounded-[28px] border border-[#DCCFC1] bg-[#F8F3EC]';

  const input =
    'w-full min-w-0 rounded-xl border border-[#DCCFC1] bg-[#FBF8F3] px-4 py-3 text-sm text-[#302722] placeholder:text-[#A79A8D] outline-none transition focus:border-[#9C8064] focus:ring-2 focus:ring-[#9C8064]/10';

  return (
    <div
      ref={ref}
      id="mode-b-scroll-container"
      role="dialog"
      aria-modal="true"
      aria-label="Aurelia Botanics storefront"
      className="fixed inset-0 z-[100] overflow-y-auto bg-[#F7F0E7] text-[#302722] antialiased"
    >
      {/* =========================================
          NAVIGATION
      ========================================== */}

            <header className="fixed left-0 right-0 top-0 z-[120] px-3 pt-2 sm:px-6 sm:pt-3">
        <nav className="mx-auto flex max-w-[1560px] items-center justify-between rounded-full border border-white/60 bg-white/30 px-5 py-1.5 shadow-[0_8px_32px_rgba(65,48,33,0.06),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-2xl sm:px-7">


          {/* Brand */}
          <button
            type="button"
            onClick={() => scrollToSection('mode-b-hero')}
            className="shrink-0 font-serif text-lg tracking-[0.18em] text-[#302722] sm:text-xl"
          >
            AURELIA
          </button>

          {/* Desktop links */}
          <div className="hidden items-center gap-8 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('mode-b-about')}
              className="text-sm text-[#756B63] transition hover:text-[#302722]"
            >
              About
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('mode-b-products')}
              className="text-sm text-[#756B63] transition hover:text-[#302722]"
            >
              The Products
            </button>

              {/* Desktop link (Line 182) */}
            <button
              type="button"
              onClick={() => scrollToSection('mode-b-flash-sale')}
              className="text-sm text-[#756B63] transition hover:text-[#302722]"
            >
              Seasonal Archive
            </button>

          </div>

                    {/* Right actions */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openBag}
              aria-label={`Open shopping bag, ${totalItems} items`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DCD2] bg-white/60 px-3 py-1.5 text-xs text-[#756B63] transition hover:border-[#B9AA99] hover:bg-[#FBF7F1] sm:px-3.5"
            >
              <ShoppingBag size={13} />
              <span>Bag ({totalItems})</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#28221F] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#51443C] sm:px-4"
            >
              <X size={13} />
              <span className="hidden sm:inline">Exit Mode B</span>
              <span className="sm:hidden">Exit</span>
            </button>
          </div>
        </nav>

        {/* Mobile navigation */}
        <div className="mx-auto mt-2 flex max-w-[1560px] justify-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => scrollToSection('mode-b-about')}
            className="rounded-full border border-white/80 bg-[#FBF7F1]/90 px-3 py-2 text-[11px] text-[#756B63] shadow-sm backdrop-blur-xl"
          >
            About
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('mode-b-products')}
            className="rounded-full border border-white/80 bg-[#FBF7F1]/90 px-3 py-2 text-[11px] text-[#756B63] shadow-sm backdrop-blur-xl"
          >
            The Products
          </button>

          {/* Mobile pill link (Line 231) */}
          <button
            type="button"
            onClick={() => scrollToSection('mode-b-flash-sale')}
            className="rounded-full border border-white/80 bg-[#FBF7F1]/90 px-3 py-2 text-[11px] text-[#756B63] shadow-sm backdrop-blur-xl"
          >
            Archive
          </button>

        </div>
      </header>

      {/* =========================================
          1. HERO
      ========================================== */}

      <section
        id="mode-b-hero"
        className="relative isolate h-[100svh] min-h-[600px] overflow-hidden bg-[#EDE0D2] max-lg:bg-[#EAE0D5] lg:min-h-[760px]"
      >
        {/* Background atmosphere */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `
              radial-gradient(
                ellipse at 50% 48%,
                rgba(255,250,243,0.55) 0%,
                rgba(237,224,210,0.12) 48%,
                rgba(237,224,210,0.9) 100%
              )
            `,
          }}
        />

        {/* Portrait image */}
        <motion.div
          initial={rm ? false : { opacity: 0, y: 35, scale: 1.04 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 z-[1]"
        >
                    <img
            src="/mode-b-hero.png"
            alt="A woman with a gentle botanical skincare ritual"
            className="absolute inset-0 h-[100svh] min-h-[600px] w-full max-w-none scale-[0.96] object-cover object-[50%_18%] lg:inset-auto lg:bottom-[6%] lg:left-1/2 lg:h-[96vh] lg:min-h-0 lg:max-h-[920px] lg:w-[min(98vw,980px)] lg:-translate-x-1/2 lg:scale-[1.03] lg:object-contain lg:object-bottom"
            style={{
              maskImage:
                'radial-gradient(ellipse 58% 66% at 50% 48%, black 52%, transparent 94%), linear-gradient(to right, transparent 0%, black 24%, black 76%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 74%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 58% 66% at 50% 48%, black 52%, transparent 94%), linear-gradient(to right, transparent 0%, black 24%, black 76%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 74%, transparent 100%)',
              maskComposite: 'intersect',
              WebkitMaskComposite: 'source-in',
            }}
          />

        </motion.div>

        {/* Mobile/tablet bottom scrim: keeps AURELIA BOTANICS and the side notes high-contrast */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[55%] bg-gradient-to-t from-[#241B16]/75 via-[#241B16]/25 to-transparent lg:hidden"
        />

                {/* Left editorial note */}
        <div className="absolute left-6 top-[28%] z-20 hidden max-w-[230px] sm:block lg:left-12">
          <p className="text-[10px] font-semibold tracking-[0.26em] text-[#7A6855] sm:text-[11px]">
            BOTANICAL BARRIER CARE
          </p>

          <p className="mt-3.5 font-serif text-xl leading-[1.45] text-[#3D332C] sm:text-2xl">
            A quieter approach to skincare.
          </p>
        </div>

        {/* Right editorial note */}
        <div className="absolute right-6 top-[28%] z-20 hidden text-right sm:block lg:right-12">
          <p className="font-serif text-2xl text-[#3D332C] sm:text-3xl">
            Skin, at ease.
          </p>

          <p className="mt-3 text-[10px] font-semibold tracking-[0.26em] text-[#7A6855] sm:text-[11px]">
            RITUAL · RESTORE · REFINE
          </p>
        </div>


          {/* Centered brand typography across collarbone (nudged slightly right) */}
        <div className="absolute inset-x-0 bottom-8 z-20 flex translate-x-3 flex-col items-center justify-center px-2 pb-[env(safe-area-inset-bottom)] text-center sm:translate-x-5 lg:bottom-[4%]">

          <motion.h1
            initial={rm ? false : { opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 1 }}
            className="w-full overflow-visible whitespace-nowrap font-serif text-[13vw] leading-none tracking-[0.14em] text-[#FAF6F0]/95 drop-shadow-[0_6px_28px_rgba(35,31,30,0.16)] sm:text-[10.5vw] lg:text-[9.5rem]"
          >
            AURELIA
          </motion.h1>

          <motion.p
            initial={rm ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.9 }}
            className="mt-2 pl-[0.45em] font-sans text-[10px] font-medium tracking-[0.45em] text-[#FAF6F0] sm:text-sm lg:text-[#111111]/95"
          >
            BOTANICS
          </motion.p>
        </div>


        {/* Mobile side notes */}
        <div className="absolute bottom-[25%] left-4 z-10 max-w-[125px] sm:hidden">
          <p className="text-[8px] font-medium tracking-[0.16em] text-[#E3DACD]">
            BOTANICAL BARRIER CARE
          </p>
          <p className="mt-2 font-serif text-sm leading-snug text-[#FAF6F0]">
            A quieter approach to skincare.
          </p>
        </div>

        <div className="absolute bottom-[25%] right-4 z-10 max-w-[125px] text-right sm:hidden">
          <p className="font-serif text-base text-[#FAF6F0]">
            Skin, at ease.
          </p>
          <p className="mt-2 text-[8px] tracking-[0.13em] text-[#E3DACD]">
            RITUAL · RESTORE · REFINE
          </p>
        </div>
      </section>

      {/* =========================================
          2. ABOUT
      ========================================== */}

      <section
        id="mode-b-about"
        ref={aboutSectionRef}
        className="relative z-30 -mt-8 w-full bg-transparent lg:h-[180vh]"
      >
                <motion.div
          {...(isDesktop ? {} : mobileReveal(!!rm))}
          className="relative flex w-full flex-col justify-center overflow-hidden rounded-t-[36px] border-t border-[#DFD1C2] bg-[#F7F0E7] px-3 pb-10 pt-20 shadow-[0_-24px_65px_rgba(65,48,33,0.12)] sm:rounded-t-[48px] sm:px-6 sm:pb-12 sm:pt-24 lg:sticky lg:top-0 lg:min-h-screen lg:pb-5 lg:pt-16"

          style={{
            ...(isDesktop ? { y: aboutSheetY } : {}),
            backgroundImage: 'radial-gradient(ellipse at 50% 35%, rgba(255,252,247,0.85) 0%, rgba(247,240,231,0.4) 55%, rgba(235,222,206,0.75) 100%)',
          }}
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center">
            <motion.div className="flex w-full flex-col items-center text-center max-lg:!opacity-100 max-lg:!transform-none" style={{ opacity: aboutHeaderOpacity }}>
              <span className="rounded-full border border-[#DCCFC1] bg-[#FBF7F1]/90 px-4 py-1.5 text-xs text-[#6E6258] shadow-2xs">
               The Aurelia Approach
              </span>
              <h2 className="mt-4 font-serif text-4xl leading-[1.12] text-[#302722] sm:text-5xl lg:text-[3.4rem]">
                Gentle by design.<br />
                <em>Thoughtful by nature.</em>
              </h2>
            </motion.div>

            <div className="mt-8 grid w-full grid-cols-1 gap-4 px-4 pb-3 sm:grid-cols-2 sm:gap-5 lg:hidden" aria-label="Botanical philosophy cards">
              <motion.article
                key="outer-left-mobile"
                className="relative flex h-[305px] w-full max-w-[340px] justify-self-center overflow-hidden sm:last:col-span-2 rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)]"
                style={{ rotate: 0 }}
                whileTap={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <img src="/bento/tile-11.png" alt="Cold-pressed botanicals, oat lipids and chamomile" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                  <h3 className="font-serif text-xl italic text-[#302722]">Pure Plant Origin</h3>
                  <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Crafted from cold-pressed botanicals, oat lipids, and soothing chamomile.</p>
                </div>
              </motion.article>
              <motion.article
                key="inner-left-mobile"
                className="relative flex h-[305px] w-full max-w-[340px] justify-self-center overflow-hidden sm:last:col-span-2 rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)]"
                style={{ rotate: 0 }}
                whileTap={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <img src="/bento/tile-04.png" alt="Gentle clinically balanced botanical actives" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                  <h3 className="font-serif text-xl italic text-[#302722]">Gentle Science</h3>
                  <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Clinically balanced actives that brighten and calm without irritation.</p>
                </div>
              </motion.article>
              <motion.article
                key="center-mobile"
                className="relative flex h-[305px] w-full max-w-[340px] justify-self-center overflow-hidden sm:last:col-span-2 rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)]"
                style={{ rotate: 0 }}
                whileTap={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <img src="/bento/tile-03.png" alt="A four-step daily Aurelia skincare ritual" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                <div className="relative mt-auto w-full px-4 pb-6 pt-12">
                  <h3 className="font-serif text-2xl italic text-[#302722]">The Aurelia Promise</h3>
                  <p className="mt-2 text-xs leading-5 text-[#766B61]">A four-step daily ritual built to strengthen and respect your skin barrier.</p>
                </div>
              </motion.article>
              <motion.article
                key="inner-right-mobile"
                className="relative flex h-[305px] w-full max-w-[340px] justify-self-center overflow-hidden sm:last:col-span-2 rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)]"
                style={{ rotate: 0 }}
                whileTap={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <img src="/bento/tile-07.png" alt="Ceramide-rich nourishing hydration" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                  <h3 className="font-serif text-xl italic text-[#302722]">Velvet Nourishment</h3>
                  <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Ceramide-rich hydration that leaves sensitive skin soft, dewy, and resilient.</p>
                </div>
              </motion.article>
              <motion.article
                key="outer-right-mobile"
                className="relative flex h-[305px] w-full max-w-[340px] justify-self-center overflow-hidden sm:last:col-span-2 rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)]"
                style={{ rotate: 0 }}
                whileTap={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <img src="/bento/tile-12.png" alt="Small-batch botanical skincare formulation" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                  <h3 className="font-serif text-xl italic text-[#302722]">Small-Batch Craft</h3>
                  <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Slow-formulated in clean batches—zero harsh synthetics or synthetic fragrance.</p>
                </div>
              </motion.article>
            </div>

          <div className="mt-14 hidden w-full items-end justify-center lg:mt-16 lg:flex lg:-space-x-3">

              <motion.div
                className="relative z-10 shrink-0 hover:z-50"
                initial={ false }
                style={{ opacity: outerCardsOpacity, y: outerCardsY }}
              >
                <motion.article
                  className="relative flex h-[285px] w-[195px] lg:w-[215px] overflow-hidden rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)] transition-shadow hover:shadow-[0_30px_60px_-15px_rgba(48,39,34,0.28)]"
                  style={{ rotate: -6 }}
                  whileHover={{ y: -16, scale: 1.05, rotate: 0 }}
                  whileTap={{ scale: 1.03, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <img src="/bento/tile-11.png" alt="Cold-pressed botanicals, oat lipids and chamomile" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                  <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                    <h3 className="font-serif text-xl italic text-[#302722]">Pure Plant Origin</h3>
                    <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Crafted from cold-pressed botanicals, oat lipids, and soothing chamomile.</p>
                  </div>
                </motion.article>
              </motion.div>
              <motion.div
                className="relative z-20 shrink-0 hover:z-50"
                initial={ false }
                style={{ opacity: innerCardsOpacity, y: innerCardsY }}
              >
                <motion.article
                  className="relative flex h-[320px] w-[210px] lg:w-[230px] overflow-hidden rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)] transition-shadow hover:shadow-[0_30px_60px_-15px_rgba(48,39,34,0.28)]"
                  style={{ rotate: -3 }}
                  whileHover={{ y: -16, scale: 1.05, rotate: 0 }}
                  whileTap={{ scale: 1.03, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <img src="/bento/tile-04.png" alt="Gentle clinically balanced botanical actives" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                  <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                    <h3 className="font-serif text-xl italic text-[#302722]">Gentle Science</h3>
                    <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Clinically balanced actives that brighten and calm without irritation.</p>
                  </div>
                </motion.article>
              </motion.div>
              <motion.div
                className="relative z-30 shrink-0 hover:z-50"
                initial={ false }
                style={{ opacity: centerCardOpacity, y: centerCardY }}
              >
                <motion.article
                  className="relative flex h-[355px] w-[235px] lg:w-[260px] overflow-hidden rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)] transition-shadow hover:shadow-[0_30px_60px_-15px_rgba(48,39,34,0.28)]"
                  style={{ rotate: 0 }}
                  whileHover={{ y: -16, scale: 1.05, rotate: 0 }}
                  whileTap={{ scale: 1.03, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <img src="/bento/tile-03.png" alt="A four-step daily Aurelia skincare ritual" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                  <div className="relative mt-auto w-full px-4 pb-6 pt-12">
                    <h3 className="font-serif text-2xl italic text-[#302722]">The Aurelia Promise</h3>
                    <p className="mt-2 text-xs leading-5 text-[#766B61]">A four-step daily ritual built to strengthen and respect your skin barrier.</p>
                  </div>
                </motion.article>
              </motion.div>
              <motion.div
                className="relative z-20 shrink-0 hover:z-50"
                initial={ false }
                style={{ opacity: innerCardsOpacity, y: innerCardsY }}
              >
                <motion.article
                  className="relative flex h-[320px] w-[210px] lg:w-[230px] overflow-hidden rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)] transition-shadow hover:shadow-[0_30px_60px_-15px_rgba(48,39,34,0.28)]"
                  style={{ rotate: 3 }}
                  whileHover={{ y: -16, scale: 1.05, rotate: 0 }}
                  whileTap={{ scale: 1.03, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <img src="/bento/tile-07.png" alt="Ceramide-rich nourishing hydration" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                  <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                    <h3 className="font-serif text-xl italic text-[#302722]">Velvet Nourishment</h3>
                    <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Ceramide-rich hydration that leaves sensitive skin soft, dewy, and resilient.</p>
                  </div>
                </motion.article>
              </motion.div>
              <motion.div
                className="relative z-10 shrink-0 hover:z-50"
                initial={ false }
                style={{ opacity: outerCardsOpacity, y: outerCardsY }}
              >
                <motion.article
                  className="relative flex h-[285px] w-[195px] lg:w-[215px] overflow-hidden rounded-[26px] border border-[#E2D6C9] bg-[#FBF8F3] shadow-[0_22px_50px_-15px_rgba(48,39,34,0.18)] transition-shadow hover:shadow-[0_30px_60px_-15px_rgba(48,39,34,0.28)]"
                  style={{ rotate: 6 }}
                  whileHover={{ y: -16, scale: 1.05, rotate: 0 }}
                  whileTap={{ scale: 1.03, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <img src="/bento/tile-12.png" alt="Small-batch botanical skincare formulation" className="absolute inset-x-0 top-0 h-[76%] w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FBF8F3] via-[#FBF8F3]/95 to-transparent" />
                  <div className="relative mt-auto w-full px-4 pb-5 pt-12">
                    <h3 className="font-serif text-xl italic text-[#302722]">Small-Batch Craft</h3>
                    <p className="mt-2 text-[11px] leading-4 text-[#766B61]">Slow-formulated in clean batches—zero harsh synthetics or synthetic fragrance.</p>
                  </div>
                </motion.article>
              </motion.div>
            </div>

                        <motion.div
              className="relative z-20 mt-7 inline-flex max-w-full flex-wrap max-lg:!opacity-100 max-lg:!transform-none items-center justify-center gap-x-6 gap-y-2 rounded-full border border-[#DCCFC1] bg-[#FBF7F1]/85 px-5 py-2.5 text-center text-[10px] tracking-[0.14em] text-[#5D4E43] shadow-xs backdrop-blur-md sm:mt-8 sm:px-7 sm:text-xs"
              style={{ opacity: purityOpacity }}
            >


              <span>✦ Dermatologist Reviewed</span>
              <span>✦ Barrier-Safe pH 5.2</span>
              <span>✦ Cold-Pressed Botanicals</span>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {selectedTile && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#241C17]/65 p-4 backdrop-blur-xl" role="dialog" aria-modal="true" aria-label="Gallery image preview" onClick={() => setSelectedTile(null)}>
          <div className="relative w-full max-w-4xl overflow-hidden rounded-[28px] border border-white/20 bg-[#F7F0E7]/10 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setSelectedTile(null)} aria-label="Close preview" className="absolute right-4 top-4 z-10 rounded-full border border-white/30 bg-black/25 p-3 text-white backdrop-blur-md"><X size={18} /></button>
            <img src={selectedTile.src} onError={(event) => { event.currentTarget.src = '/hero-stage.png'; }} alt={selectedTile.caption} className="max-h-[78vh] w-full object-contain" />
            <div className="border-t border-white/15 bg-white/10 px-6 py-4 text-center text-sm tracking-wide text-white/90 backdrop-blur-md">{selectedTile.caption}</div>
          </div>
        </div>
      )}

      {/* =========================================
          3. PRODUCT SHOWCASES
      ========================================== */}

      <section id="mode-b-products" className="relative z-30 w-full bg-transparent">
        {/* Stage 3A */}
        <section ref={productsStageARef} aria-label="The collection, products one and two" className="relative z-30 -mt-8 w-full bg-transparent lg:h-[215vh]">
          <motion.div {...(isDesktop ? {} : mobileReveal(!!rm))} style={{ ...(isDesktop ? { y: stageASheetY } : {}), backgroundImage: 'radial-gradient(ellipse at 50% 45%, #F6EFE6 35%, #EADBC9 75%, #DECAB3 100%)' }} className="rounded-t-[36px] border-t border-[#D1BFA9] bg-[#F6EFE6] px-3 pb-4 pt-36 shadow-[0_-24px_65px_rgba(46,36,31,0.12)] sm:rounded-t-[48px] sm:px-6 sm:pt-28 lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:flex-col lg:overflow-hidden lg:pt-24">
            <motion.header className="mx-auto w-full max-w-5xl shrink-0 text-center max-lg:!opacity-100 max-lg:!transform-none" style={{ y: stageAHeaderY, opacity: stageAHeaderOpacity }}>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-[#A85D40]">THE COLLECTION</p>
              <h2 className="mt-1.5 font-serif text-3xl font-normal italic tracking-[-0.01em] text-[#302722] sm:text-4xl lg:text-[2.95rem]">Meet your daily ritual.</h2>
            </motion.header>
            <div className="mx-auto mt-6 grid w-full max-w-[1120px] grid-cols-1 gap-6 lg:grid-cols-2">
              {BRAND_PRODUCTS.slice(0, 2).map((p, localIndex) => {
                const i = localIndex + 0;
                const quick = () => { addToBag({ id: `product-${String(p.id)}`, name: p.name, price: p.price, subtitle: p.tagline }); setCheckoutStep('bag'); setBagOpen(true); };
                return (
                  <ProductStageCard
                    eager
                    key={p.id}
                    p={p}
                    step={i + 1}
                    title={i === 0 ? 'Pure Amino Cloud Facewash' : p.name}
                    price={i === 0 ? '18.00' : p.price.toFixed(2)}
                    y={localIndex === 0 ? stageAProduct1Y : stageAProduct2Y}
                    opacity={localIndex === 0 ? stageAProduct1Opacity : stageAProduct2Opacity}
                    onAdd={() => addToBag({ id: `product-${String(p.id)}`, name: p.name, price: p.price, subtitle: p.tagline })}
                    onQuick={quick}
                  />
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* Stage 3B */}
        <section ref={productsStageBRef} aria-label="The collection, products three and four" className="relative z-30 -mt-8 w-full bg-transparent lg:h-[215vh]">
          <motion.div {...(isDesktop ? {} : mobileReveal(!!rm))} style={{ ...(isDesktop ? { y: stageBSheetY } : {}), backgroundImage: 'radial-gradient(ellipse at 50% 45%, #F6EFE6 35%, #EADBC9 75%, #DECAB3 100%)' }} className="rounded-t-[36px] border-t border-[#D1BFA9] bg-[#F6EFE6] px-3 pb-4 pt-36 shadow-[0_-24px_65px_rgba(46,36,31,0.12)] sm:rounded-t-[48px] sm:px-6 sm:pt-28 lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:flex-col lg:overflow-hidden lg:pt-24">
            <motion.header className="mx-auto w-full max-w-5xl shrink-0 text-center max-lg:!opacity-100 max-lg:!transform-none" style={{ y: stageBHeaderY, opacity: stageBHeaderOpacity }}>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-[#A85D40]">THE COLLECTION</p>
              <h2 className="mt-1.5 font-serif text-3xl font-normal italic tracking-[-0.01em] text-[#302722] sm:text-4xl lg:text-[2.95rem]">Seal &amp; shield your barrier.</h2>
            </motion.header>
            <div className="mx-auto mt-6 grid w-full max-w-[1120px] grid-cols-1 gap-6 lg:grid-cols-2">
              {BRAND_PRODUCTS.slice(2, 4).map((p, localIndex) => {
                const i = localIndex + 2;
                const quick = () => { addToBag({ id: `product-${String(p.id)}`, name: p.name, price: p.price, subtitle: p.tagline }); setCheckoutStep('bag'); setBagOpen(true); };
                return (
                  <ProductStageCard
                    key={p.id}
                    p={p}
                    step={i + 1}
                    title={i === 0 ? 'Pure Amino Cloud Facewash' : p.name}
                    price={i === 0 ? '18.00' : p.price.toFixed(2)}
                    y={localIndex === 0 ? stageBProduct1Y : stageBProduct2Y}
                    opacity={localIndex === 0 ? stageBProduct1Opacity : stageBProduct2Opacity}
                    onAdd={() => addToBag({ id: `product-${String(p.id)}`, name: p.name, price: p.price, subtitle: p.tagline })}
                    onQuick={quick}
                  />
                );
              })}
            </div>
          </motion.div>
        </section>
      </section>

      {/* =========================================
          4. FLASH SALE COLLECTION
      ========================================== */}

      <motion.section
        id="mode-b-flash-sale"
        {...(isDesktop ? {} : mobileReveal(!!rm))}
        className="relative z-30 -mt-8 rounded-t-[36px] border-t border-[#D1BFA9] bg-[#E8DCCF] px-5 pb-20 pt-36 shadow-[0_-24px_65px_rgba(46,36,31,0.12)] sm:rounded-t-[48px] sm:px-8 sm:pt-28 lg:pt-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-medium tracking-[0.25em] text-[#94785E]">THE SEASONAL ARCHIVE</p>
              <h2 className={`${sectionTitle} mt-5`}>The 60% flash collection.</h2>
              <p className={sectionDescription}>Selected formulations from the archive, available at a special seasonal price.</p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-[#CDBBA8] px-4 py-2 text-[10px] tracking-[0.18em] text-[#806B58]">LIMITED COLLECTION</span>
          </div>

          <div className="mx-auto mt-10 grid min-w-0 max-w-5xl gap-5 md:grid-cols-2">
            {FLASH_SALE_ITEMS.map((f) => (
              <article key={f.id} className="flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-[#D8C9B9] bg-[#F8F3EC] p-3 sm:p-4">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#D4C4B4] bg-[#9CAF88] lg:aspect-[2/1]">
                  <img src="/stages/product-pedestal-bg.png" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center" />
                  <ProductBottle3D type={f.type} name={f.name} c1={f.c1} c2={f.c2} className="relative z-10 h-full w-full" />
                  <span aria-hidden className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 rounded-full border border-[#302722]/15 bg-[#FBF8F3]/85 px-2.5 py-1 text-[10px] font-medium text-[#302722] backdrop-blur-sm lg:hidden">↻ Drag 360°</span>
                  <span className="absolute right-3 top-3 z-20 rounded-full bg-[#3F493D] px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-white">60% OFF</span>
                </div>

                <div className="flex flex-1 flex-col pt-4">
                  <h3 className="font-serif text-xl font-medium text-[#302722] sm:text-2xl">{f.name}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#817468]">{f.tagline}</p>

                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="text-sm text-[#A99B8E] line-through">${f.originalPrice.toFixed(2)}</span>
                    <span className="font-serif text-3xl text-[#3F493D]">${f.flashPrice.toFixed(2)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToBag({ id: `archive-${String(f.id)}`, name: f.name, price: f.flashPrice, subtitle: f.tagline, isArchive: true })}
                    className="mt-4 self-start rounded-full border border-[#393F34] bg-transparent px-5 py-2.5 text-xs font-medium tracking-wide text-[#393F34] transition hover:bg-[#393F34] hover:text-white max-lg:min-h-[44px]"
                  >
                    Add to Bag
                  </button>

                
                </div>
              </article>
            ))}
          </div>

        </div>
      </motion.section>

            {/* =========================================
          5. METRICS
      ========================================== */}

      <motion.section id="mode-b-journey" {...(isDesktop ? {} : mobileReveal(!!rm))} className="bg-[#8B9A7E] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <p className="text-[10px] font-medium tracking-[0.25em] text-[#F5EFE6]/85">
              OUR JOURNEY
            </p>

            <h2 className="mt-5 font-serif text-4xl tracking-tight text-[#FAF6F0] sm:text-5xl">
              A growing commitment to care.
            </h2>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {METRICS.map((metric) => (
              <div
                key={metric.l}
                className="min-w-0 rounded-[28px] border border-white/35 bg-[#F8F3EC] px-3 py-8 text-center shadow-[0_18px_40px_-20px_rgba(38,48,33,0.28)] sm:px-6 sm:py-10"
              >
                <div className="font-serif text-3xl text-[#59644F] sm:text-5xl">
                  <Count to={metric.to} suffix={metric.s} />
                </div>

                <div className="mt-3 text-[10px] tracking-[0.13em] text-[#8C7D70] sm:text-xs">
                  {metric.l}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 text-center text-[10px] text-[#F5EFE6]/75">
            Illustrative prototype metrics — not verified participant or
            customer findings.
          </p>
        </div>
      </motion.section>


      {/* =========================================
          6. CONTACT / STUDIO INQUIRY
      ========================================== */}

      <motion.section id="mode-b-contact" {...(isDesktop ? {} : mobileReveal(!!rm))} className="bg-[#EDE3D8] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-6xl min-w-0 gap-12 lg:grid-cols-2">
          {/* Contact details */}
          <div className="min-w-0">
            <p className="text-[10px] font-medium tracking-[0.25em] text-[#9B8067]">
              GET IN TOUCH
            </p>

            <h2 className={`${sectionTitle} mt-5`}>
              Talk to the studio.
            </h2>

            <p className={sectionDescription}>
              Have a question about a formulation, a product, or a possible
              collaboration? We would love to hear from you.
            </p>

            <div className="mt-10 space-y-5 text-sm text-[#716459]">
              <p className="flex items-center gap-3">
                <Mail size={17} className="shrink-0 text-[#9B8067]" />
                {STUDIO.email}
              </p>

              <p className="flex items-center gap-3">
                <Phone size={17} className="shrink-0 text-[#9B8067]" />
                {STUDIO.phone}
              </p>

              <p className="flex items-start gap-3">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-[#9B8067]"
                />
                <span>{STUDIO.address}</span>
              </p>
            </div>

            <div className="mt-12 h-px max-w-xs bg-[#D4C5B6]" />

            <p className="mt-6 font-serif text-2xl text-[#746456]">
              A little more care, every day.
            </p>
          </div>

          {/* Inquiry form */}
          <div className="min-w-0 rounded-[28px] border border-[#DCCFC1] bg-[#F8F3EC] p-5 sm:p-9">
            {state === 'done' ? (
              <div className="py-12 text-center">
                <CheckCircle2
                  className="mx-auto text-[#65745B]"
                  size={42}
                />

                <h3 className="mt-5 font-serif text-2xl text-[#302722]">
                  Inquiry received.
                </h3>

                <p className="mt-3 text-sm text-[#85776B]">
                  Thank you, {form.name || 'friend'}. We will reply by email.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      name: '',
                      email: '',
                      product: BRAND_PRODUCTS[0].short,
                      message: '',
                    });
                    setState('idle');
                  }}
                  className="mt-8 rounded-full border border-[#CDBBA8] px-5 py-2.5 text-xs text-[#6F5C4C] transition hover:bg-[#EFE5D9]"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <>
                <h3 className="font-serif text-2xl text-[#302722]">
                  Send an inquiry
                </h3>

                <p className="mt-2 text-sm text-[#928477]">
                  Tell us what you would like to know.
                </p>

                                <form onSubmit={send} className="mt-7 space-y-4">
                  <input
                    required
                    className={input}
                    placeholder="Your name"
                    value={form.name}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        name: event.target.value,
                      })
                    }
                  />

                  <input
                    required
                    type="email"
                    className={input}
                    placeholder="Email address"
                    value={form.email}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        email: event.target.value,
                      })
                    }
                  />

                  <textarea
                    required
                    rows={4}
                    className={`${input} resize-y`}
                    placeholder="Your message"
                    value={form.message}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        message: event.target.value,
                      })
                    }
                  />


                  {state === 'error' && (
                    <p className="text-xs text-red-600">
                      Could not send your inquiry. Please check your
                      connection and try again.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={state === 'loading'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#393F34] py-3.5 text-sm font-medium text-white transition hover:bg-[#515A49] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {state === 'loading' ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Send inquiry'
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </motion.section>

      {/* =========================================
          7. FOOTER
      ========================================== */}

      <footer className="bg-[#E5D8CA] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="font-serif text-lg tracking-[0.16em] text-[#493D34]">
            AURELIA BOTANICS
          </p>

          <p className="text-center text-[10px] tracking-[0.12em] text-[#8A7A6D]">
            A QUIETER APPROACH TO SKINCARE.
          </p>

          <button
            type="button"
            onClick={() => scrollToSection('mode-b-hero')}
            className="text-xs text-[#6E5D4E] transition hover:text-[#302722]"
          >
            Back to top ↑
          </button>
        </div>
      </footer>

      {/* =========================================
          SLIDE-OVER BAG & COD CHECKOUT
      ========================================== */}
      {bagOpen && (
        <div className="fixed inset-0 z-[160]">
          <button
            type="button"
            aria-label="Close shopping bag"
            onClick={() => setBagOpen(false)}
            className="absolute inset-0 bg-[#211B17]/35 backdrop-blur-[3px]"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag and checkout"
            data-bag-drawer
            className="absolute right-0 top-0 flex h-full w-full max-w-[480px] flex-col max-lg:pb-[max(1.25rem,env(safe-area-inset-bottom))] border-l border-[#DCCFC1] bg-[#FAF6F0] text-[#302722] shadow-[-24px_0_70px_rgba(48,39,34,0.18)]"
          >
            <div className="flex items-center justify-between border-b border-[#E5D9CD] px-5 py-5 sm:px-7">
              <div>
                <p className="text-[10px] tracking-[0.22em] text-[#8D7968]">AURELIA BOTANICS</p>
                <h2 className="mt-1 font-serif text-2xl">
                  {checkoutStep === 'bag' ? 'Your bag' : checkoutStep === 'checkout' ? 'Delivery & payment' : 'Order received'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close drawer"
                className="rounded-full border border-[#DCCFC1] p-2.5 text-[#6E6258] transition hover:bg-white max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
              >
                <X size={17} />
              </button>
            </div>

            {checkoutStep === 'bag' && (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                  {bag.length === 0 ? (
                    <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                      <ShoppingBag size={28} className="text-[#9B8B7C]" />
                      <h3 className="mt-5 font-serif text-2xl">A little space for your ritual.</h3>
                      <p className="mt-2 max-w-xs text-sm leading-6 text-[#85776B]">
                        Your bag is currently empty. Explore the collection and add a formulation when you are ready.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setBagOpen(false);
                          scrollToSection('mode-b-products');
                        }}
                        className="mt-6 rounded-full border border-[#393F34] px-5 py-2.5 text-xs text-[#393F34] transition hover:bg-[#393F34] hover:text-white max-lg:min-h-[44px]"
                      >
                        Explore the collection
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {bag.map((item) => (
                        <article key={item.id} className="rounded-[22px] border border-[#E4D8CC] bg-white/55 p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              {item.isArchive && (
                                <span className="text-[9px] tracking-[0.16em] text-[#8B795F]">SEASONAL ARCHIVE</span>
                              )}
                              <h3 className="mt-1 font-serif text-xl">{item.name}</h3>
                              <p className="mt-1 text-xs leading-5 text-[#897B6F]">{item.subtitle}</p>
                              <p className="mt-3 text-sm text-[#4D443C]">${item.price.toFixed(2)} each</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromBag(item.id)}
                              className="shrink-0 text-[11px] text-[#9A8170] underline underline-offset-4 transition hover:text-[#302722]"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="mt-4 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[#DCCFC1] bg-[#FBF8F3]">
                              <button
                                type="button"
                                aria-label={`Decrease ${item.name} quantity`}
                                onClick={() => changeBagQuantity(item.id, -1)}
                                className="px-3 py-2 text-[#5C5147] transition hover:bg-white max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
                              >
                                −
                              </button>
                              <span className="min-w-8 text-center text-xs tabular-nums">{item.qty}</span>
                              <button
                                type="button"
                                aria-label={`Increase ${item.name} quantity`}
                                onClick={() => changeBagQuantity(item.id, 1)}
                                className="px-3 py-2 text-[#5C5147] transition hover:bg-white max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-serif text-lg">${(item.price * item.qty).toFixed(2)}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                {bag.length > 0 && (
                  <div className="border-t border-[#E2D6CA] bg-[#FBF8F3] px-5 py-5 sm:px-7">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#75685D]">Subtotal · {totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
                      <span className="font-serif text-xl">${subtotal.toFixed(2)}</span>
                    </div>
                    <p className="mt-2 text-xs text-[#74806A]">Free Carbon-Neutral Shipping</p>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('checkout')}
                      className="mt-5 flex w-full items-center justify-center rounded-full bg-[#393F34] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#515A49]"
                    >
                      Continue to Delivery &amp; Payment →
                    </button>
                    <p className="mt-3 text-center text-[10px] leading-5 text-[#9A8C80]">
                      Your total is shown clearly before you place an order.
                    </p>
                  </div>
                )}
              </>
            )}

            {checkoutStep === 'checkout' && (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('bag')}
                    className="mb-6 text-xs text-[#827366] underline underline-offset-4"
                  >
                    ← Back to your bag
                  </button>
                  <p className="text-sm leading-6 text-[#7E7165]">
                    Choose the payment experience that feels comfortable. Your order total remains transparent.
                  </p>

                  <div className="mt-7 space-y-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      aria-pressed={paymentMethod === 'cod'}
                      className={`w-full rounded-[22px] border p-5 text-left transition ${
                        paymentMethod === 'cod'
                          ? 'border-[#9EAD91] bg-[#F0F3EB] shadow-sm'
                          : 'border-[#E2D6CA] bg-white/55 hover:bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-serif text-xl">Cash on Delivery (COD)</span>
                        <span className="rounded-full bg-[#DDE7D5] px-3 py-1 text-[9px] font-medium tracking-[0.12em] text-[#53634A]">TRUSTED OPTION</span>
                      </div>
                      <p className="mt-2 text-xs leading-6 text-[#7B7065]">
                        Pay comfortably at your doorstep upon inspection • Zero extra fee
                      </p>
                      {paymentMethod === 'cod' && <p className="mt-3 text-[10px] tracking-[0.12em] text-[#627457]">✓ SELECTED</p>}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      aria-pressed={paymentMethod === 'card'}
                      className={`w-full rounded-[22px] border p-5 text-left transition ${
                        paymentMethod === 'card'
                          ? 'border-[#9EAD91] bg-[#F0F3EB] shadow-sm'
                          : 'border-[#E2D6CA] bg-white/55 hover:bg-white'
                      }`}
                    >
                      <span className="font-serif text-xl">Card / UPI Instant Payment</span>
                      <p className="mt-2 text-xs leading-6 text-[#7B7065]">
                        Encrypted checkout • Instant confirmation
                      </p>
                      {paymentMethod === 'card' && <p className="mt-3 text-[10px] tracking-[0.12em] text-[#627457]">✓ SELECTED</p>}
                    </button>
                  </div>

                  <div className="mt-8 rounded-[20px] border border-[#E2D6CA] bg-white/55 p-4">
                    <div className="flex justify-between text-xs text-[#7B7065]">
                      <span>Items ({totalItems})</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-[#74806A]">
                      <span>Carbon-neutral shipping</span>
                      <span>Free</span>
                    </div>
                    <div className="mt-4 border-t border-[#E7DDD3] pt-4 flex justify-between">
                      <span className="text-sm">Total</span>
                      <span className="font-serif text-2xl">${subtotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E2D6CA] bg-[#FBF8F3] px-5 py-5 sm:px-7">
                  <button
                    type="button"
                    disabled={bag.length === 0}
                    onClick={() => setCheckoutStep('done')}
                    className="w-full rounded-full bg-[#393F34] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#515A49] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Place Order (${subtotal.toFixed(2)})
                  </button>
                  <p className="mt-3 text-center text-[10px] text-[#9A8C80]">
                    {paymentMethod === 'cod' ? 'Cash is collected at your doorstep. No advance payment.' : 'This is a visual checkout prototype; no payment is processed.'}
                  </p>
                </div>
              </>
            )}

            {checkoutStep === 'done' && (
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-7 py-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E3EBDD] text-[#596B50]">
                  <CheckCircle2 size={30} />
                </div>
                <p className="mt-7 text-[10px] tracking-[0.2em] text-[#8A7969]">AURELIA BOTANICS</p>
                <h3 className="mt-3 font-serif text-3xl">Your ritual is on its way</h3>
                <p className="mt-4 max-w-sm text-sm leading-7 text-[#817468]">
                  {paymentMethod === 'cod'
                    ? 'Your Cash on Delivery preference has been honored. Pay comfortably at your doorstep, with unhurried and transparent pricing.'
                    : 'Your order summary is confirmed in this prototype. No card or UPI payment has been collected.'}
                </p>
                <p className="mt-3 text-[10px] leading-5 text-[#A09286]">
                  Demo confirmation only — this prototype does not transmit or fulfill a real order.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBag([]);
                    setBagOpen(false);
                    setCheckoutStep('bag');
                    scrollToSection('mode-b-hero');
                  }}
                  className="mt-8 rounded-full bg-[#393F34] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#515A49]"
                >
                  Return to exploring Mode B
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}