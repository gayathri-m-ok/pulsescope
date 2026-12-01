'use client';
import { useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;
const SERIF = { fontFamily: 'var(--font-serif), Georgia, serif' } as const;

const FLOATING_MOTES = [
  { top: '20%', left: '14%', size: 6, duration: 7.5, delay: 0 },
  { top: '32%', left: '44%', size: 5, duration: 9, delay: 1.2 },
  { top: '16%', left: '68%', size: 7, duration: 8, delay: 0.6 },
  { top: '44%', left: '84%', size: 5, duration: 10, delay: 2 },
  { top: '50%', left: '28%', size: 4, duration: 8.5, delay: 1.5 },
];

export default function Hero() {
  const rm = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 24 });

  const imgX = useTransform(smoothX, [-0.5, 0.5], rm ? [0, 0] : [10, -10]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], rm ? [0, 0] : [7, -7]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (rm) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: rm ? 'auto' : 'smooth' });

  const reveal = (delay: number) => ({
    initial: rm ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.85, ease: EASE },
  });

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="flex min-h-[100svh] w-full flex-col overflow-x-clip"
    >
      {/* Translucent frosted-glass blur bubbles (not solid white) with playful hover wiggle */}
      <nav className="fixed inset-x-0 top-0 z-30 flex min-w-0 items-center justify-between gap-3 px-4 py-4 sm:px-10">
        <motion.button
          onClick={() => go('top')}
          style={SERIF}
          whileHover={
            rm
              ? undefined
              : {
                  rotate: [0, -3, 3, -1.5, 0],
                  scale: 1.05,
                  transition: { duration: 0.45, ease: 'easeInOut' },
                }
          }
          whileTap={rm ? undefined : { scale: 0.96 }}
          className="rounded-full border border-white/40 bg-white/25 px-4 py-1.5 font-serif text-lg italic tracking-tight text-[#23262F] shadow-[0_4px_16px_rgba(35,38,47,0.06)] backdrop-blur-md transition-colors hover:bg-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#31473A] sm:text-xl"
        >
          PulseScope
        </motion.button>

        <div className="flex items-center gap-2 sm:gap-3">
          {[
            ['briefing', 'Briefing'],
            ['launchpad', 'Launchpad'],
            ['insights', 'Insights'],
          ].map(([id, label]) => (
            <motion.button
              key={id}
              onClick={() => go(id)}
              style={SERIF}
              whileHover={
                rm
                  ? undefined
                  : {
                      rotate: [0, -4, 4, -2, 0],
                      y: -2,
                      scale: 1.06,
                      transition: { duration: 0.45, ease: 'easeInOut' },
                    }
              }
              whileTap={rm ? undefined : { scale: 0.95 }}
              className="rounded-full border border-white/45 bg-white/25 max-lg:min-h-[44px] px-3.5 py-1.5 font-serif text-sm font-medium text-[#23262F] shadow-[0_4px_16px_rgba(35,38,47,0.06)] backdrop-blur-md transition-colors hover:border-white/70 hover:bg-white/45 hover:text-[#31473A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#31473A] sm:px-4 sm:text-base"
            >
              {label}
            </motion.button>
          ))}
        </div>
      </nav>

      {/* Taller upper photo stage with object-[50%_30%] so top room above products is clearly visible */}
      <div className="relative w-full bg-[#F4EDE4] max-lg:bg-[#EDE3D8]">
        <div className="relative w-full overflow-hidden max-lg:bg-[#EDE3D8]">
          {!imgFailed ? (
            <motion.div
              style={{ x: imgX, y: imgY }}
              animate={rm ? undefined : { scale: [1.015, 1.03, 1.015] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-full"
            >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hero-stage.png"
                alt="AURELIA Botanics skincare flat-lay with river pebbles, soap foam and baby's-breath flowers"
                onError={() => setImgFailed(true)}
                className="relative aspect-[16/10] w-full object-cover object-center sm:aspect-[16/9] lg:aspect-auto lg:h-[58vh]"
              />
            </motion.div>
          ) : (
            <div className="h-full w-full object-cover object-center" />
          )}

          {/* Subtle golden sunlit bokeh motes */}
          {!rm &&
            FLOATING_MOTES.map((mote, i) => (
              <motion.span
                key={i}
                aria-hidden
                style={{
                  top: mote.top,
                  left: mote.left,
                  width: mote.size,
                  height: mote.size,
                }}
                animate={{
                  y: [0, -18, 0],
                  opacity: [0.25, 0.75, 0.25],
                  scale: [0.9, 1.25, 0.9],
                }}
                transition={{
                  duration: mote.duration,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute rounded-full bg-[#FFF8EB] shadow-[0_0_12px_rgba(255,244,214,0.9)]"
              />
            ))}
        </div>

        {/* Exact 50/50 seam-straddling PulseScope display title */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex translate-y-1/2 justify-center px-4">
          <motion.h1
            {...reveal(0.15)}
            className="font-sans text-5xl font-extrabold leading-none tracking-tight text-[#FDF6EF] drop-shadow-[0_4px_20px_rgba(24,36,29,0.28)] sm:text-7xl lg:text-[5rem]"
          >
            PulseScope
          </motion.h1>
        </div>
      </div>

      {/* Slimmer, compact Botanical Forest Green band */}
      <div className="relative z-10 flex min-h-[54svh] flex-1 flex-col justify-between bg-[#31473A] px-6 pb-16 pt-9 text-center text-[#FDF6EF] sm:min-h-[48svh] sm:px-12 sm:pb-10 sm:pt-11 lg:min-h-[42vh]">
        <div className="mx-auto my-auto max-w-2xl">
          <motion.p
            {...reveal(0.3)}
            style={SERIF}
            className="font-serif text-xl font-normal italic text-[#E6EFE9] sm:text-2xl lg:text-[2rem]"
          >
            Decoding Visual Aesthetics &amp; Consumer Trust
          </motion.p>

          <motion.p
            {...reveal(0.4)}
            className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-[#FDF6EF]/90 sm:text-sm"
          >
            Experience one skincare brand and one flash sale, shown two ways, and see how motion,
            depth and visual noise change what you trust.
          </motion.p>

          <motion.div {...reveal(0.5)}>
            <motion.button
              onClick={() => go('briefing')}
              whileHover={rm ? undefined : { y: -2, scale: 1.03 }}
              whileTap={rm ? undefined : { scale: 0.97 }}
              className="group relative mt-3.5 inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#FDF6EF] max-lg:min-h-[44px] px-6 py-2.5 text-sm font-semibold text-[#31473A] shadow-lg transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDF6EF] sm:mt-4 sm:px-7 sm:py-3"
            >
              <span className="relative z-10 flex items-center gap-2">
                Enter Experiment Studio{' '}
                <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
              </span>
            </motion.button>
          </motion.div>
        </div>

        <div className="mx-auto mt-3 w-full max-w-7xl overflow-x-auto border-t border-[#FDF6EF]/15 pt-2.5 font-mono text-[10px] tracking-wide text-[#FDF6EF]/75 sm:text-xs">
          <span className="whitespace-nowrap">
            Mode A vs. Mode B Stimulus &nbsp;•&nbsp; 3D Spatial Depth vs. Visual Noise &nbsp;•&nbsp;
            Empirical UX Testbed
          </span>
        </div>
      </div>
    </section>
  );
}