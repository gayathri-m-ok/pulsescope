'use client';
import { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';
import { mobileReveal, useIsDesktop } from '@/hooks/useIsDesktop';

const SERIF = { fontFamily: 'var(--font-serif), Georgia, serif' } as const;

const TUBE_MASK: React.CSSProperties = {
  WebkitMaskImage:
    'radial-gradient(ellipse 58% 66% at 48% 48%, #000 46%, transparent 86%)',
  maskImage:
    'radial-gradient(ellipse 58% 66% at 48% 48%, #000 46%, transparent 86%)',
};

export default function ExperimentBriefing() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rm = !!useReducedMotion();
  const isDesktop = useIsDesktop();
  const [tubeFailed, setTubeFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end end'],
  });
  const sp = useSpring(scrollYProgress, { stiffness: 85, damping: 24, mass: 0.45 });

  // Beat 1: Full-screen #EFEAE0 sheet overtakes Hero
  const sheetY = useTransform(sp, [0, 0.22], ['12%', '0%']);

  // Beat 2: Starts dead-center in the viewport ('82%'), then glides cleanly to its exact final left spot ('0%')
  const tubeX = useTransform(sp, [0.24, 0.52], ['82%', '0%']);
  const tubeScale = useTransform(sp, [0.24, 0.52], [1.55, 1.24]);

  // Beat 2b: Editorial headline & narrative reveal on top-right
  const textOpacity = useTransform(sp, [0.38, 0.56], [0, 1]);
  const textY = useTransform(sp, [0.38, 0.56], [24, 0]);
  const barScale = useTransform(sp, [0.35, 0.95], [0.15, 1]);

  // Beat 3: Two large staggered foam swirls appear
  const foamOpacity = useTransform(sp, [0.56, 0.72], [0, 1]);
  const foamScale = useTransform(sp, [0.56, 0.72], [0.88, 1]);
  const foamY = useTransform(sp, [0.56, 0.72], [28, 0]);

  // Beat 4: Specific Mode A & Mode B details appear cleanly inside the larger swirls
  const labelsOpacity = useTransform(sp, [0.74, 0.9], [0, 1]);
  const labelsY = useTransform(sp, [0.74, 0.9], [16, 0]);

  return (
    <div id="briefing" ref={containerRef} className="relative z-20 -mt-8 w-full lg:h-[320vh]">
      <motion.section
        key={isDesktop ? 'desktop' : 'mobile'}
        {...(isDesktop
          ? { style: rm ? undefined : { y: sheetY } }
          : mobileReveal(rm))}
        className="relative flex w-full items-center overflow-hidden rounded-t-[32px] bg-[#EFEAE0] py-12 shadow-[0_-20px_60px_rgba(24,36,29,0.2)] sm:rounded-t-[44px] sm:py-16 lg:sticky lg:top-0 lg:min-h-screen lg:py-10"
      >
        <div className="mx-auto w-full max-w-[86rem] px-4 sm:px-8 lg:px-10">
          <div className="grid min-w-0 items-center gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
            {/* LEFT: Shifted closer to left edge so there is no dead empty space */}
            <motion.div
              {...(isDesktop
                ? { style: rm ? undefined : { x: tubeX, scale: tubeScale } }
                : mobileReveal(rm))}
              className="relative z-20 mx-auto flex w-full max-w-[460px] items-center justify-center sm:max-w-[580px] lg:-ml-12 xl:-ml-16"
            >
              {!tubeFailed ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/facewash-foam.png"
                  alt="AURELIA Botanics Cleanser Facewash with airy soap foam"
                  onError={() => setTubeFailed(true)}
                  style={TUBE_MASK}
                  className="h-auto max-h-[210px] w-full object-contain sm:max-h-[250px] lg:max-h-none"
                />
              ) : (
                <div className="flex h-72 w-full items-center justify-center text-center font-serif text-xl italic text-[#31473A]">
                  AURELIA Botanics Cleanser
                </div>
              )}
            </motion.div>

            {/* RIGHT: Narrative + Staggered Diagonal Foam Swirls (Mode A higher, Mode B lower-right) */}
            <div className="relative z-10 min-w-0">
              <motion.div
                {...(isDesktop
                  ? { style: rm ? undefined : { opacity: textOpacity, y: textY } }
                  : mobileReveal(rm))}
              >
                <div
                  className="mb-4 h-1 w-24 overflow-hidden rounded-full bg-[#23262F]/10"
                  aria-hidden
                >
                  <motion.div
                    className="h-full origin-left rounded-full bg-[#31473A]"
                    style={{ scaleX: rm || !isDesktop ? 1 : barScale }}
                  />
                </div>

                <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#23262F] sm:text-4xl lg:text-5xl">
                  Same brand. Same sale.{' '}
                  <span style={SERIF} className="font-serif font-normal italic text-[#31473A]">
                    Two ways to see it.
                  </span>
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#23262F]/85 sm:text-base">
                  Both storefronts show <strong className="font-semibold text-[#23262F]">AURELIA Botanics</strong> with the same four products and the same 60% flash sale on two of them. Only the visual treatment changes. Afterwards, tell us which one felt more trustworthy, and why.
                </p>
              </motion.div>

              {/* Organic Staggered Layout: Mode A sits higher-left, Mode B sits lower-right */}
              <div className="mt-4 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 sm:gap-8">
                {/* Foam Swirl 1 — MODE A (Positioned higher) */}
                <motion.div
                  {...(isDesktop
                    ? { style: rm ? undefined : { opacity: foamOpacity, scale: foamScale, y: foamY } }
                    : mobileReveal(rm))}
                  className="relative flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-[#8B4A2B]/30 bg-gradient-to-br from-[#9E522B]/20 via-[#7A3B1E]/15 to-[#F7ECE3]/80 p-7 text-center shadow-[0_20px_50px_-16px_rgba(35,38,47,0.16)] backdrop-blur-xl sm:-mt-2 sm:min-h-[360px] sm:p-8"
                >
                  <motion.div
                    style={rm || !isDesktop ? undefined : { opacity: labelsOpacity, y: labelsY }}
                    className="relative z-10 max-w-[270px]"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E1907] px-3.5 py-1 font-mono text-[11px] font-bold tracking-wider text-[#FDF6EF] shadow-sm">
                      <Lock size={11} /> MODE A
                    </span>
                    <h3 className="mt-3 text-base font-bold text-[#3E1907] sm:text-lg">
                      Conventional High-Urgency Grid
                    </h3>
                    <p className="mt-2 text-xs font-medium leading-relaxed text-[#3E1907]/90 sm:text-[13px]">
                      Flat 2D layout using loud red sale banners, countdown timers, and dense discount stickers that compete for eye fixation.
                    </p>
                  </motion.div>
                </motion.div>

                {/* Foam Swirl 2 — MODE B (Positioned lower and slightly right) */}
                <motion.div
                  {...(isDesktop
                    ? { style: rm ? undefined : { opacity: foamOpacity, scale: foamScale, y: foamY } }
                    : mobileReveal(rm, 0.12))}
                  className="relative flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-[#31473A]/25 bg-gradient-to-br from-[#8FA68A]/25 via-[#31473A]/12 to-[#F4F8F2]/85 p-7 text-center shadow-[0_20px_50px_-16px_rgba(35,38,47,0.16)] backdrop-blur-xl sm:mt-16 sm:min-h-[360px] sm:translate-x-4 sm:p-8"
                >
                  <motion.div
                    style={rm || !isDesktop ? undefined : { opacity: labelsOpacity, y: labelsY }}
                    className="relative z-10 max-w-[270px]"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#31473A] px-3.5 py-1 font-mono text-[11px] font-bold tracking-wider text-[#FDF6EF] shadow-sm">
                      <Sparkles size={11} /> MODE B
                    </span>
                    <h3 className="mt-3 text-base font-bold text-[#24352B] sm:text-lg">
                      Calm 3D Spatial Showcase
                    </h3>
                    <p className="mt-2 text-xs font-medium leading-relaxed text-[#31473A]/90 sm:text-[13px]">
                      Interactive 3D product depth with serene frosted-glass framing and unhurried visual hierarchy that builds brand trust.
                    </p>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}