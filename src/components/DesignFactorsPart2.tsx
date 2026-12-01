'use client';
import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { mobileReveal, useIsDesktop } from '@/hooks/useIsDesktop';
import { Type, Clock, Box, Sparkles } from 'lucide-react';

const SERIF = { fontFamily: 'var(--font-serif), Georgia, serif' } as const;

const BOTTLE_MASK: React.CSSProperties = {
  WebkitMaskImage:
    'radial-gradient(ellipse 52% 64% at 50% 50%, #000 40%, rgba(0,0,0,0.4) 64%, transparent 84%)',
  maskImage:
    'radial-gradient(ellipse 52% 64% at 50% 50%, #000 40%, rgba(0,0,0,0.4) 64%, transparent 84%)',
};

const FACTORS_4_TO_6 = [
  {
    id: 'typography',
    num: '04',
    icon: Type,
    tilt: -1.3,
    title: 'Typography & Hierarchy',
    subtitle: 'Competing Loud Caps vs. Editorial Rhythm',
    takeaway: 'Pairing expressive serif headings with clean sans-serif body copy lets the eye scan without strain.',
  },
  {
    id: 'urgency',
    num: '05',
    icon: Clock,
    tilt: 1.2,
    title: 'Urgency & Dark Patterns',
    subtitle: 'Countdown Pressure vs. Unhurried Discovery',
    takeaway: 'Artificial scarcity timers trigger buyer skepticism, while transparent pricing builds lasting trust.',
  },
  {
    id: 'materiality',
    num: '06',
    icon: Box,
    tilt: -1.1,
    title: 'Tactile Materiality & Glass',
    subtitle: 'Hard Opaque Boxes vs. Frosted Depth Layers',
    takeaway: 'Soft translucency and light-reactive surfaces echo physical glass packaging and craft quality.',
  },
] as const;

const MODE_LABEL = 'mt-2 text-center font-mono text-[8px] font-bold leading-tight tracking-wide';

function MiniUiIllustration({ id, rm }: { id: (typeof FACTORS_4_TO_6)[number]['id']; rm: boolean }) {
  if (id === 'typography') {
    return (
      <div className="grid grid-cols-2 gap-2" aria-hidden>
        {/* Mode A: heavy competing caps */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#3E1907]/15 bg-[#FDF8F3] p-2.5">
          <div className="flex flex-col items-center leading-none">
            <span className="font-sans text-[10px] font-black uppercase tracking-tight text-[#FF3B30]">FLASH SALE</span>
            <span className="font-sans text-[10px] font-black uppercase tracking-tight text-[#3E1907]">60% OFF!!</span>
            <span className="mt-1 rounded-[2px] bg-[#FFD60A] px-1 font-sans text-[7px] font-black uppercase text-[#3E1907]">ONLY 3 LEFT!</span>
          </div>
          <span className={`${MODE_LABEL} text-[#3E1907]`}>MODE A • LOUD CAPS</span>
        </div>

        {/* Mode B: flowing italic serif with a delicate brand line */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#31473A]/20 bg-[#F6EFE6] p-2.5">
          <div className="flex flex-col items-center leading-tight">
            <span style={SERIF} className="font-serif text-[13px] italic text-[#302722]">Meet your daily ritual.</span>
            <span style={SERIF} className="mt-1 font-serif text-[8px] tracking-[0.18em] text-[#6E6258]">AURELIA <span className="font-sans text-[6px] tracking-[0.2em]">Botanics</span></span>
          </div>
          <span className={`${MODE_LABEL} text-[#31473A]`}>MODE B • EDITORIAL</span>
        </div>
      </div>
    );
  }

  if (id === 'urgency') {
    return (
      <div className="grid grid-cols-2 gap-2" aria-hidden>
        {/* Mode A: live-style countdown and unavailable COD */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#FF3B30]/30 bg-[#FDF8F3] p-2.5">
          <span className="rounded bg-[#FF3B30] px-2 py-0.5 font-mono text-[10px] font-bold text-white">00:14:59</span>
          <span className="mt-1.5 text-[7px] font-bold text-[#3E1907]/70 line-through decoration-[#FF3B30] decoration-2">COD Unavailable</span>
          <span className={`${MODE_LABEL} text-[#B3261E]`}>MODE A • TIMER + NO COD</span>
        </div>

        {/* Mode B: transparent price and COD with no fee */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#31473A]/20 bg-[#F6EFE6] p-2.5">
          <span style={SERIF} className="font-serif text-base text-[#302722]">$18.00</span>
          <span className="mt-1 rounded-full bg-[#8B9A7E]/25 px-1.5 py-0.5 text-[6px] font-bold text-[#3F523E]">Cash on Delivery • $0 Fee</span>
          <span className={`${MODE_LABEL} text-[#31473A]`}>MODE B • COD + $18.00</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2" aria-hidden>
      {/* Mode A: rigid sharp-bordered opaque box */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#3E1907]/15 bg-[#FDF8F3] p-2.5">
        <div className="w-full border-2 border-[#3E1907]/30 bg-white px-2 py-2 text-center">
          <span className="font-sans text-[8px] font-bold text-[#3E1907]">Ceramide Cream</span>
          <span className="block font-sans text-[7px] text-[#3E1907]/70">$56.00</span>
        </div>
        <span className={`${MODE_LABEL} text-[#3E1907]`}>MODE A • FLAT BORDER</span>
      </div>

      {/* Mode B: frosted glass pill + rotating 3D bottle with a back label */}
      <div style={{ perspective: 400 }} className="flex flex-col items-center justify-center rounded-2xl border border-[#31473A]/25 bg-[#9CAF88] p-2.5">
        <div className="flex w-full items-center gap-1.5 rounded-xl border border-white/50 bg-white/40 px-2 py-1.5 backdrop-blur-md">
          <motion.span
            animate={rm ? undefined : { rotateY: [-35, 35, -35] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformStyle: 'preserve-3d' }}
            className="h-6 w-3 shrink-0 rounded-[3px] bg-gradient-to-r from-[#F6EFE6] via-white to-[#E4D6C4] shadow"
          />
          <div className="min-w-0">
            <span className="block font-sans text-[6px] font-bold text-[#23352B]">Ingredients &amp; EAN</span>
            <span className="mt-0.5 flex h-2.5 items-end gap-[1px]">
              {[3, 5, 2, 5, 3, 4, 2, 5, 3].map((h, n) => (
                <span key={n} style={{ height: `${h * 2}px` }} className="w-[1px] bg-[#23352B]" />
              ))}
            </span>
          </div>
        </div>
        <span className={`${MODE_LABEL} text-[#23352B]`}>MODE B • FROSTED + 360°</span>
      </div>
    </div>
  );
}

function Flashcard({
  factor,
  motionStyle,
  rm,
  index,
}: {
  factor: (typeof FACTORS_4_TO_6)[number];
  motionStyle: { opacity: MotionValue<number>; y: MotionValue<number> };
  rm: boolean;
  index: number;
}) {
  const isDesktop = useIsDesktop();
  const Icon = factor.icon;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 180, damping: 20 });
  const sy = useSpring(my, { stiffness: 180, damping: 20 });
  const rotateX = useTransform(sy, new Array(-0.5, 0.5), rm ? new Array(0, 0) : new Array(6, -6));
  const rotateY = useTransform(sx, new Array(-0.5, 0.5), rm ? new Array(0, 0) : new Array(-6, 6));

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (rm) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div style={{ perspective: 900 }} className="min-w-0">
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        {...(isDesktop
          ? {
              initial: rm ? (false as const) : { rotate: factor.tilt },
              whileHover: rm ? undefined : { rotate: 0, y: -6, scale: 1.02 },
              style: rm
                ? undefined
                : {
                    opacity: motionStyle.opacity,
                    y: motionStyle.y,
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d' as const,
                  },
            }
          : mobileReveal(rm, index * 0.08))}
        className="flex h-full flex-col justify-between gap-3 rounded-[28px] border border-white/85 bg-[#FDF9F4]/55 p-3 shadow-[0_20px_50px_-16px_rgba(35,38,47,0.16),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-shadow duration-300 hover:shadow-[0_28px_60px_-14px_rgba(49,71,58,0.24)]"
      >
        {/* UPPER SIDE: Interactive Mode A vs. Mode B Visual Demo */}
        <div>
          <MiniUiIllustration id={factor.id} rm={rm} />
        </div>

        {/* LOWER SIDE: Crisp Botanical Forest Green (#31473A) Rectangular Text Box */}
        <div className="flex flex-1 flex-col justify-between rounded-[20px] bg-[#31473A] p-4 text-left text-[#FDF6EF] shadow-inner">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF6EF]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FDF6EF]">
              <Icon size={10} /> {factor.num}
            </span>

            <h3 className="mt-2.5 text-base font-bold leading-snug text-[#FDF6EF] sm:text-[17px]">
              {factor.title}
            </h3>
            <p className="mt-0.5 text-[11px] font-semibold text-[#B8D4C2]">
              {factor.subtitle}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#FDF6EF]/90">
              {factor.takeaway}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
export default function DesignFactorsPart2() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rm = !!useReducedMotion();
  const isDesktop = useIsDesktop();
  const [bottleFailed, setBottleFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: new Array('start end', 'end end'),
  });
  const sp = useSpring(scrollYProgress, { stiffness: 85, damping: 24, mass: 0.45 });

  // Beat 1: Full-screen #F3ECE1 sheet overtakes Section 4
  const sheetY = useTransform(sp, new Array(0, 0.2), new Array('12%', '0%'));

  // Beat 2: Sunscreen bottle starts dead-center, then glides cleanly to the right column
  const bottleRight = useTransform(sp, new Array(0.22, 0.44), new Array('50%', '0%'));
  const bottleX = useTransform(sp, new Array(0.22, 0.44), new Array('50%', '0%'));
  const bottleScale = useTransform(sp, new Array(0.22, 0.44), new Array(1.42, 1.18));

  const fadeIn = new Array<number>(0, 1);
  const slideUp = new Array<number>(18, 0);

  // Beat 2b: Header reveals on the left
  const headO = useTransform(sp, new Array(0.34, 0.5), fadeIn);
  const headY = useTransform(sp, new Array(0.34, 0.5), slideUp);
  const barScale = useTransform(sp, new Array(0.3, 0.96), new Array(0.15, 1));

  // Beat 3, 4, 5: Factors 04, 05, 06 frosted glass tilt flashcards reveal sequentially
  const f4O = useTransform(sp, new Array(0.46, 0.6), fadeIn);
  const f4Y = useTransform(sp, new Array(0.46, 0.6), slideUp);

  const f5O = useTransform(sp, new Array(0.6, 0.74), fadeIn);
  const f5Y = useTransform(sp, new Array(0.6, 0.74), slideUp);

  const f6O = useTransform(sp, new Array(0.74, 0.88), fadeIn);
  const f6Y = useTransform(sp, new Array(0.74, 0.88), slideUp);

  const cardMotions = [
    { opacity: f4O, y: f4Y },
    { opacity: f5O, y: f5Y },
    { opacity: f6O, y: f6Y },
  ];

  return (
    <div id="factors-part-2" ref={containerRef} className="relative z-50 -mt-8 w-full lg:h-[350vh]">
      <motion.section
        key={isDesktop ? 'desktop' : 'mobile'}
        {...(isDesktop
          ? { style: rm ? undefined : { y: sheetY } }
          : mobileReveal(rm))}
        className="relative flex w-full items-center overflow-hidden rounded-t-[32px] bg-[#F3ECE1] py-12 shadow-[0_-20px_60px_rgba(24,36,29,0.2)] sm:rounded-t-[44px] sm:py-16 lg:sticky lg:top-0 lg:min-h-screen lg:py-10"
      >
        <div className="relative mx-auto flex w-full max-w-[86rem] flex-col px-4 sm:px-8 lg:block lg:px-10">
          {/* RIGHT STAGE: AURELIA Sunscreen Pump Bottle starts dead-center, glides to right */}
          <motion.div
            {...(isDesktop
              ? {
                  style: rm
                    ? { y: '-50%' }
                    : { right: bottleRight, x: bottleX, y: '-50%', scale: bottleScale },
                }
              : mobileReveal(rm))}
            className="pointer-events-none relative z-10 mx-auto mb-6 flex w-full max-w-[240px] items-center justify-center max-lg:order-2 max-lg:mt-5 sm:max-w-[380px] lg:absolute lg:top-1/2 lg:mb-0 lg:w-[34%] lg:max-w-[440px]"
          >
            {!bottleFailed ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src="/sunscreen-tube.png"
                alt="AURELIA Botanics Sunscreen Pump Bottle"
                onError={() => setBottleFailed(true)}
                style={BOTTLE_MASK}
                className="h-auto max-h-[200px] w-full object-contain lg:max-h-none"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center text-center font-serif text-xl italic text-[#31473A]">
                AURELIA Botanics Sunscreen
              </div>
            )}
          </motion.div>

          {/* LEFT COLUMN: Section Heading + Factors 04–06 Frosted Glass Tilt Flashcards */}
          <div className="relative z-30 mr-auto w-full min-w-0 lg:w-[63%] max-lg:contents">
            <motion.div
              {...(isDesktop
                ? { style: rm ? undefined : { opacity: headO, y: headY } }
                : mobileReveal(rm))}
              className="max-lg:order-1"
            >
              <div className="mb-3 h-1 w-24 overflow-hidden rounded-full bg-[#23262F]/10" aria-hidden>
                <motion.div
                  className="h-full origin-left rounded-full bg-[#31473A]"
                  style={{ scaleX: rm || !isDesktop ? 1 : barScale }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#31473A]/10 px-3 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#31473A]">
                  <Sparkles size={10} /> UI/UX ANATOMY • PART 2 OF 2
                </span>
              </div>

              <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-[#23262F] sm:text-4xl">
                How hierarchy and pacing{' '}
                <span style={SERIF} className="font-serif font-normal italic text-[#31473A]">
                  shape buyer confidence
                </span>
              </h2>
            </motion.div>

            {/* 3 Frosted Glass Flashcards: Upper Demo + Lower Green Rectangular Text Box */}
            <div className="mt-5 grid grid-cols-1 gap-5 max-lg:order-3 sm:grid-cols-3">
              {FACTORS_4_TO_6.map((factor, idx) => (
                <Flashcard
                  key={factor.id}
                  factor={factor}
                  motionStyle={cardMotions[idx]}
                  rm={rm}
                  index={idx}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}