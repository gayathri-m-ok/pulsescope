'use client';
import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Eye, Info, ShieldCheck, Sparkles } from 'lucide-react';
import { COMPARATIVE_INSIGHTS } from '@/data/mockData';
import { mobileReveal, useIsDesktop } from '@/hooks/useIsDesktop';

const SERIF = { fontFamily: 'var(--font-serif), Georgia, serif' } as const;

const METRICS = [
  ['fluency', 'Cognitive fluency'],
  ['attention', 'Visual attention focus'],
  ['trust', 'Perceived brand trust'],
] as const;

const BAR_COLORS = ['#86BC8E', '#F3D5A5'];

const TAKEAWAYS = [
  {
    icon: Sparkles,
    badge: '01 • FLUENCY',
    tilt: -1.1,
    title: 'Easier on the Brain',
    body: 'Without loud stickers or flashing badges, shoppers understand the products and 60% sale immediately without feeling overwhelmed.',
  },
  {
    icon: Eye,
    badge: '02 • FOCUS',
    tilt: 0.9,
    title: 'Eyes Stay on the Product',
    body: 'Calm 3D depth naturally guides attention to the skincare bottles instead of scattering eyes across urgency banners.',
  },
  {
    icon: ShieldCheck,
    badge: '03 • TRUST',
    tilt: -0.9,
    title: 'More Confidence to Buy',
    body: 'Unhurried, editorial presentation makes the brand feel authentic and trustworthy rather than pushy.',
  },
] as const;

function TakeawayFlashcard({
  item,
  rm,
}: {
  item: (typeof TAKEAWAYS)[number];
  rm: boolean;
}) {
  const Icon = item.icon;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 180, damping: 20 });
  const sy = useSpring(my, { stiffness: 180, damping: 20 });
  const rotateX = useTransform(sy, Array.of(-0.5, 0.5), rm ? Array.of(0, 0) : Array.of(7, -7));
  const rotateY = useTransform(sx, Array.of(-0.5, 0.5), rm ? Array.of(0, 0) : Array.of(-7, 7));

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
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
    <div style={{ perspective: 850 }} className="min-w-0">
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        initial={rm ? false : { rotate: item.tilt }}
        whileHover={rm ? undefined : { rotate: 0, y: -5, scale: 1.02 }}
        whileTap={rm ? undefined : { rotate: 0, scale: 0.99 }}
        style={
          rm
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
                className="flex h-full flex-col justify-between rounded-2xl border border-[#31473A]/25 bg-[#DCE8DD]/95 p-3.5 shadow-[0_14px_34px_-12px_rgba(33,51,41,0.18),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md transition-shadow duration-300 hover:border-[#31473A]/45 hover:bg-[#D4E3D5] hover:shadow-[0_22px_44px_-12px_rgba(33,51,41,0.26)]"
      >
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#31473A]/10 px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#31473A]">
            <Icon size={11} /> {item.badge}
          </span>
          <h4 className="mt-2 text-xs font-extrabold text-[#1E2420] sm:text-[13px]">
            {item.title}
          </h4>
          <p className="mt-1 text-[11px] leading-relaxed text-[#23262F]/85">
            {item.body}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function ComparativeInsights() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rm = !!useReducedMotion();
  const isDesktop = useIsDesktop();
  const [imgSrc, setImgSrc] = useState('/results-water.png');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: Array.of('start end', 'end end'),
  });
  const sp = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.45 });

  // Beat 1 (0.0 -> 0.22): Full-bleed sheet rises with sharp corners
  const sheetY = useTransform(sp, Array.of(0, 0.22), Array.of('8%', '0%'));

  // Beat 2 (0.44 -> 0.72): Stays 100% full-height top-to-bottom and docks flush to right 38%
  const stageWidth = useTransform(sp, Array.of(0.44, 0.72), Array.of('100%', '38%'));
  const dividerOpacity = useTransform(sp, Array.of(0.44, 0.68), Array.of(0, 1));
  const titleScale = useTransform(sp, Array.of(0.44, 0.72), Array.of(1.15, 0.82));

  // Beat 3 (0.64 -> 0.88): Left 60% results & plain-English flashcards reveal smoothly
  const contentO = useTransform(sp, Array.of(0.64, 0.86), Array.of(0, 1));
  const contentY = useTransform(sp, Array.of(0.64, 0.86), Array.of(20, 0));
  return (
    <div id="insights" ref={containerRef} className="relative z-50 -mt-8 w-full lg:h-[380vh]">
      {/* Inline SVG liquid-refraction filter for the submerged "PulseScope" emblem */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden>
        <defs>
          <filter id="water-ripple" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.006 0.018"
              numOctaves="1"
              seed="4"
              result="noise"
            >
              {!rm && (
                <animate
                  attributeName="baseFrequency"
                  dur="9s"
                  values="0.006 0.018; 0.010 0.026; 0.006 0.018"
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
          </filter>
        </defs>
      </svg>

      {/* Full-bleed edge-to-edge #ECEAE2 canvas */}
      <motion.section
        key={isDesktop ? 'desktop' : 'mobile'}
        {...(isDesktop
          ? { style: rm ? undefined : { y: sheetY } }
          : mobileReveal(rm))}
        className="relative flex w-full items-center overflow-hidden bg-[#ECEAE2] shadow-[0_-24px_65px_rgba(24,36,29,0.22)] lg:sticky lg:top-0 lg:min-h-screen"
      >
        {/* RIGHT 1/3 FULL-HEIGHT FOREST-GREEN PANEL */}
        <motion.div
          style={rm ? { width: '38%' } : { width: stageWidth }}
          className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden flex-col items-center justify-center overflow-hidden bg-[#1D2E25] lg:flex"
        >
          {/* Reddish-brown architectural dividing line */}
          <motion.div
            aria-hidden
            style={rm ? { opacity: 1 } : { opacity: dividerOpacity }}
            className="absolute inset-y-0 left-0 z-20 w-[4px] bg-gradient-to-b from-[#7A3B23] via-[#5E2A17] to-[#7A3B23] shadow-[0_0_20px_rgba(94,42,23,0.45)]"
          />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt="Complete AURELIA Botanics skincare collection in shallow forest-green reflection pool"
            onError={() => {
              if (imgSrc !== '/hero-stage.png') setImgSrc('/hero-stage.png');
            }}
            className="h-full w-full object-contain object-center"
          />

          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#14221A]/85 via-transparent to-transparent"
          />

          {/* Submerged Water-Rippled "PulseScope" Emblem */}
          <motion.div
            style={rm ? { scale: 0.82 } : { scale: titleScale }}
            className="absolute inset-x-0 bottom-[6%] flex flex-col items-center justify-center text-center"
          >
            <motion.span
              animate={
                rm
                  ? undefined
                  : {
                      x: Array.of(-2.5, 2.5, -2.5),
                      y: Array.of(-1.5, 1.5, -1.5),
                      rotate: Array.of(-0.35, 0.35, -0.35),
                    }
              }
              transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                ...SERIF,
                filter: rm ? undefined : 'url(#water-ripple)',
                textShadow:
                  '0 4px 24px rgba(13, 24, 18, 0.85), 0 1px 2px rgba(255,255,255,0.5)',
              }}
              className="inline-block select-none font-serif text-7xl font-normal italic tracking-tight text-[#F7EFE2] sm:text-8xl xl:text-[6.5rem]"
            >
              PulseScope
            </motion.span>
            <span className="mt-4 font-mono text-[10px] tracking-[0.26em] text-[#F3D5A5] uppercase">
              AURELIA Botanics • Study Findings
            </span>
          </motion.div>
        </motion.div>

        {/* LEFT 60% CONTENT STAGE */}
        <div className="relative z-20 mx-auto w-full max-w-[86rem] px-4 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-8">
          {/* Mobile Full-Width Water Pool Card (< lg) */}
          <div className="relative mb-6 w-full overflow-hidden rounded-3xl border-b-4 border-[#5E2A17] bg-[#1D2E25] shadow-md lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgSrc}
              alt="AURELIA Botanics collection in shallow water pool"
              className="h-auto w-full object-contain"
            />
            <span
              style={{
                ...SERIF,
                filter: rm ? undefined : 'url(#water-ripple)',
              }}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 font-serif text-4xl italic text-[#F7EFE2] drop-shadow"
            >
              PulseScope
            </span>
          </div>

          <motion.div
            {...(isDesktop
              ? { style: rm ? undefined : { opacity: contentO, y: contentY } }
              : mobileReveal(rm))}
            className="w-full min-w-0 lg:w-[58%]"
          >
            <span className="inline-flex items-center rounded-full border border-[#31473A]/20 bg-[#31473A]/10 px-3 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#31473A]">
              EMPIRICAL RESULTS • MODE A VS. MODE B
            </span>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1E2420] sm:text-4xl lg:text-[2.65rem]">
              <span style={SERIF} className="font-serif font-normal italic text-[#31473A]">
                Mode B
              </span>{' '}
              wins on fluency, focus and trust
            </h2>

            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#23262F]/85 sm:text-sm">
              Both storefronts offered the exact same 60% flash sale. Here is how shoppers responded
              when clutter was replaced with calm 3D depth:
            </p>

            {/* 3 Botanical Forest Green (#31473A) Metric Comparison Cards */}
            <div className="mt-4 grid min-w-0 gap-3.5 sm:grid-cols-3">
              {METRICS.map(([key, label]) => (
                <div
                  key={key}
                  className="min-w-0 rounded-2xl bg-[#31473A] p-4 text-[#FDF6EF] shadow-[0_16px_40px_-14px_rgba(33,51,41,0.35)]"
                >
                  <h3 className="text-xs font-semibold tracking-wide text-[#FDF6EF] sm:text-sm">
                    {label}
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {COMPARATIVE_INSIGHTS.map((d, i) => (
                      <div key={d.id}>
                        <div className="mb-1 flex justify-between gap-2 text-[11px] text-[#FDF6EF]/90">
                          <span>
  {i === 0 ? 'Mode A · Static Clutter' : 'Mode B · Calm 3D'}
</span>

                          <span className="font-mono font-bold text-[#F3D5A5]">{d[key]}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-black/25">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: BAR_COLORS[i % BAR_COLORS.length] }}
                            initial={rm ? false : { width: 0 }}
                            whileInView={{ width: `${d[key]}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, ease: 'easeOut' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 3 Interactive Pointer-Tilt Flashcards: What These Results Tell Us */}
            <div className="mt-4">
              <div className="mb-2 font-mono text-[10px] font-bold tracking-widest text-[#31473A] uppercase">
                What These Results Tell Us 
              </div>
              <div className="grid min-w-0 gap-3.5 sm:grid-cols-3">
                {TAKEAWAYS.map((item) => (
                  <TakeawayFlashcard key={item.title} item={item} rm={rm} />
                ))}
              </div>
            </div>

            {/* Concise Methodology Disclaimer */}
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#31473A]/12 bg-white/60 px-3.5 py-2 text-[11px] leading-relaxed text-[#23262F]/80">
              <Info size={14} className="mt-0.5 shrink-0 text-[#31473A]" />
              <p>
                Attention focus comes from computational saliency modeling, and fluency/trust come
                from pilot survey ratings (illustrative placeholders until full pilot data is
                collected; not human eye-tracking).
              </p>
            </div>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}