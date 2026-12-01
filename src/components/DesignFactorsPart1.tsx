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
import { Layers, Palette, Sparkles, Maximize2 } from 'lucide-react';

const SERIF = { fontFamily: 'var(--font-serif), Georgia, serif' } as const;

const JAR_MASK: React.CSSProperties = {
  WebkitMaskImage:
    'radial-gradient(ellipse 52% 58% at 50% 50%, #000 38%, rgba(0,0,0,0.4) 62%, transparent 82%)',
  maskImage:
    'radial-gradient(ellipse 52% 58% at 50% 50%, #000 38%, rgba(0,0,0,0.4) 62%, transparent 82%)',
};
const FACTORS_1_TO_3 = [
  {
    id: 'depth',
    num: '01',
    icon: Layers,
    tilt: -1.4,
    title: 'Spatial Depth & Motion',
    subtitle: 'Flat 2D Grid vs. Floating 3D Parallax',
    takeaway: 'Gentle Z-axis depth guides natural eye fixation, whereas flat grids scatter attention.',
  },
  {
    id: 'color',
    num: '02',
    icon: Palette,
    tilt: 1.1,
    title: 'Color Psychology & Temperature',
    subtitle: 'Aggressive Alert Red vs. Warm Botanical Neutrals',
    takeaway: 'High-saturation red triggers defensive skepticism; warm cream and forest green build calm credibility.',
  },
  {
    id: 'whitespace',
    num: '03',
    icon: Maximize2,
    tilt: -1.1,
    title: 'Visual Clutter & Whitespace',
    subtitle: 'Dense Urgency Stickers vs. Editorial Breathing Room',
    takeaway: 'Generous negative space lowers cognitive load and elevates perceived formulation quality.',
  },
] as const;

const MODE_LABEL = 'mt-2 text-center font-mono text-[8px] font-bold leading-tight tracking-wide';

function MiniUiIllustration({ id, rm }: { id: (typeof FACTORS_1_TO_3)[number]['id']; rm: boolean }) {
  if (id === 'depth') {
    return (
      <div className="grid grid-cols-2 gap-2" aria-hidden>
        {/* Mode A: flat 4-column strip with red 60% OFF tags */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#3E1907]/15 bg-[#FDF8F3] p-2.5">
          <div className="grid w-full grid-cols-4 gap-1">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="relative flex h-11 items-end justify-center rounded-[3px] border border-[#3E1907]/15 bg-white pb-1">
                <span className="absolute left-0 top-0 rounded-br-[2px] bg-[#FF3B30] px-[2px] text-[5px] font-black leading-tight text-white">60% OFF</span>
                <span className="h-5 w-2 rounded-[2px] bg-[#3E1907]/30" />
              </div>
            ))}
          </div>
          <span className={`${MODE_LABEL} text-[#3E1907]`}>MODE A • 2D GRID</span>
        </div>

        {/* Mode B: sage pedestal, travertine pebble, floating rotating bottle */}
        <div style={{ perspective: 400 }} className="flex flex-col items-center justify-center rounded-2xl border border-[#31473A]/25 bg-[#9CAF88] p-2.5">
          <div className="relative flex h-11 w-full items-end justify-center">
            <span className="absolute bottom-0 h-3.5 w-16 rounded-[50%] bg-[#D8C3A9] shadow-[0_2px_5px_rgba(46,36,31,0.3)]" />
            <motion.span
              animate={rm ? undefined : { rotateY: [-28, 28, -28], y: [-1.5, 1.5, -1.5] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative mb-2 h-7 w-3.5 rounded-[3px] bg-gradient-to-r from-[#F6EFE6] via-white to-[#E4D6C4] shadow-md"
            >
              <span className="absolute -top-1.5 left-1/2 h-2 w-2 -translate-x-1/2 rounded-[2px] bg-[#231F1E]" />
            </motion.span>
          </div>
          <span className={`${MODE_LABEL} text-[#23352B]`}>MODE B • 3D PEBBLE</span>
        </div>
      </div>
    );
  }

  if (id === 'color') {
    return (
      <div className="grid grid-cols-2 gap-2" aria-hidden>
        {/* Mode A: alert red flash banner, yellow badge, COD disabled */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#FF3B30]/30 bg-[#FDF8F3] p-2.5">
          <div className="w-full rounded-[3px] bg-[#FF3B30] py-1 text-center font-mono text-[7px] font-black text-white">FLASH SALE 60%</div>
          <div className="mt-1.5 flex items-center gap-1">
            <span className="rounded-full bg-[#FFD60A] px-1.5 py-0.5 text-[7px] font-black text-[#3E1907]">60% OFF</span>
            <span className="rounded-full bg-[#3E1907]/80 px-1.5 py-0.5 text-[6px] font-bold text-white">COD DISABLED</span>
          </div>
          <span className={`${MODE_LABEL} text-[#B3261E]`}>MODE A • ALERT RED</span>
        </div>

        {/* Mode B: alabaster, botanical sage, espresso, COD trusted */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#8B9A7E]/40 bg-[#F6EFE6] p-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded-full border border-[#302722]/15 bg-[#F6EFE6]" />
            <span className="h-4 w-4 rounded-full bg-[#8B9A7E]" />
            <span className="h-4 w-4 rounded-full bg-[#302722]" />
          </div>
          <span className="mt-1.5 rounded-full bg-[#8B9A7E]/25 px-2 py-0.5 text-[7px] font-bold text-[#3F523E]">COD TRUSTED</span>
          <span className={`${MODE_LABEL} text-[#31473A]`}>MODE B • BOTANICAL</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2" aria-hidden>
      {/* Mode A: card crammed with stacked badges */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#3E1907]/15 bg-[#FDF8F3] p-2.5">
        <div className="flex w-full flex-wrap justify-center gap-0.5 rounded-[3px] border border-[#3E1907]/15 bg-white p-1">
          <span className="rounded-[2px] bg-[#FF3B30] px-1 text-[6px] font-black text-white">ONLY 3 LEFT</span>
          <span className="rounded-[2px] bg-[#FFD60A] px-1 text-[6px] font-black text-[#3E1907]">#1 VIRAL</span>
          <span className="rounded-[2px] bg-[#3E1907] px-1 text-[6px] font-black text-white">FLASH 60%</span>
          <span className="rounded-[2px] bg-[#FF3B30] px-1 text-[6px] font-black text-white">BUY 2 GET 1</span>
        </div>
        <span className={`${MODE_LABEL} text-[#3E1907]`}>MODE A • CROWDED</span>
      </div>

      {/* Mode B: spacious alabaster card, one calm pill */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#31473A]/20 bg-[#F6EFE6] p-2.5">
        <div className="flex w-full flex-col items-center gap-2 rounded-[3px] border border-[#E4D8CA] bg-[#FBF8F3] px-2 py-3">
          <span className="font-mono text-[6px] font-semibold tracking-[0.2em] text-[#A85D40]">STEP 01 · AURELIA</span>
          <span className="rounded-full border border-[#D8B8AC] bg-[#FAF3EE] px-2 py-0.5 text-[6px] font-semibold uppercase tracking-[0.18em] text-[#8C4A32]">Bestseller</span>
        </div>
        <span className={`${MODE_LABEL} text-[#31473A]`}>MODE B • EDITORIAL</span>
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
  factor: (typeof FACTORS_1_TO_3)[number];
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
export default function DesignFactorsPart1() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rm = !!useReducedMotion();
  const isDesktop = useIsDesktop();
  const [jarFailed, setJarFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: new Array('start end', 'end end'),
  });
  const sp = useSpring(scrollYProgress, { stiffness: 85, damping: 24, mass: 0.45 });

  // Beat 1: Full-screen #ECE0D1 sheet overtakes Section 3
  const sheetY = useTransform(sp, new Array(0, 0.2), new Array('12%', '0%'));

  // Beat 2: Cream Jar starts larger & dead-center (1.55), then glides left at a larger scale (1.28)
  const jarLeft = useTransform(sp, new Array(0.22, 0.44), new Array('50%', '0%'));
  const jarX = useTransform(sp, new Array(0.22, 0.44), new Array('-50%', '0%'));
  const jarScale = useTransform(sp, new Array(0.22, 0.44), new Array(1.55, 1.28));

  const fadeIn = new Array<number>(0, 1);
  const slideUp = new Array<number>(18, 0);

  // Beat 2b: Neutral, research-grounded heading reveals on the right
  const headO = useTransform(sp, new Array(0.34, 0.5), fadeIn);
  const headY = useTransform(sp, new Array(0.34, 0.5), slideUp);
  const barScale = useTransform(sp, new Array(0.3, 0.96), new Array(0.15, 1));

  // Beat 3, 4, 5: Three frosted glass flashcards reveal sequentially one by one
  const f1O = useTransform(sp, new Array(0.46, 0.6), fadeIn);
  const f1Y = useTransform(sp, new Array(0.46, 0.6), slideUp);

  const f2O = useTransform(sp, new Array(0.6, 0.74), fadeIn);
  const f2Y = useTransform(sp, new Array(0.6, 0.74), slideUp);

  const f3O = useTransform(sp, new Array(0.74, 0.88), fadeIn);
  const f3Y = useTransform(sp, new Array(0.74, 0.88), slideUp);

  const cardMotions = [
    { opacity: f1O, y: f1Y },
    { opacity: f2O, y: f2Y },
    { opacity: f3O, y: f3Y },
  ];

  return (
    <div id="factors-part-1" ref={containerRef} className="relative z-40 -mt-8 w-full lg:h-[350vh]">
            <motion.section
        key={isDesktop ? 'desktop' : 'mobile'}
        {...(isDesktop
          ? { style: rm ? undefined : { y: sheetY } }
          : mobileReveal(rm))}
        className="relative flex w-full items-center overflow-hidden rounded-t-[32px] bg-[#F3ECE1] py-12 shadow-[0_-20px_60px_rgba(24,36,29,0.2)] sm:rounded-t-[44px] sm:py-16 lg:sticky lg:top-0 lg:min-h-screen lg:py-10"
      >
        <div className="relative mx-auto flex w-full max-w-[86rem] flex-col px-4 sm:px-8 lg:block lg:px-10">
          {/* LEFT STAGE: AURELIA Cream Jar */}
          <motion.div
            {...(isDesktop
              ? {
                  style: rm
                    ? { y: '-50%' }
                    : { left: jarLeft, x: jarX, y: '-50%', scale: jarScale },
                }
              : mobileReveal(rm))}
            className="pointer-events-none relative z-10 mx-auto mb-6 flex w-full max-w-[240px] items-center justify-center max-lg:order-2 max-lg:mt-5 sm:max-w-[380px] lg:absolute lg:top-1/2 lg:mb-0 lg:w-[34%] lg:max-w-[460px]"
          >

            {!jarFailed ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src="/cream-jar.png"
                alt="AURELIA Botanics Frosted Cream Jar"
                onError={() => setJarFailed(true)}
                style={JAR_MASK}
                className="h-auto max-h-[200px] w-full object-contain lg:max-h-none"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center text-center font-serif text-xl italic text-[#31473A]">
                AURELIA Botanics Cream
              </div>
            )}
          </motion.div>

                  {/* RIGHT COLUMN: Neutral Research Heading + 3 Frosted Glass Tilt Flashcards */}
          <div className="relative z-30 ml-auto w-full min-w-0 lg:w-[63%] max-lg:contents">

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
                  <Sparkles size={10} /> UI/UX ANATOMY • PART 1 OF 2
                </span>
              </div>

              <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-[#23262F] sm:text-4xl">
                What makes an interface{' '}
                <span style={SERIF} className="font-serif font-normal italic text-[#31473A]">
                  calm and trustworthy
                </span>
              </h2>
            </motion.div>

            {/* 3 Frosted Glass Flashcards: Upper Demo + Lower Green Rectangular Text Box */}
            <div className="mt-5 grid grid-cols-1 gap-5 max-lg:order-3 sm:grid-cols-3">
              {FACTORS_1_TO_3.map((factor, idx) => (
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