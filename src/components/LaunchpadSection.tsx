'use client';
import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ClipboardList, Lock, Sparkles } from 'lucide-react';
import ModeAModal from './ModeAModal';
import ModeBModal from './ModeBModal';
import SurveyModal from './SurveyModal';
import { mobileReveal, useIsDesktop } from '@/hooks/useIsDesktop';

const SERIF = { fontFamily: 'var(--font-serif), Georgia, serif' } as const;

// Feathered studio-edge mask: gentle on mobile (so the dropper cap is never faded or clipped),
// original elliptical feathering on desktop. Written as full Tailwind classes.
const SERUM_MASK_CLASSES =
  '[-webkit-mask-image:radial-gradient(ellipse_72%_82%_at_50%_50%,#000_72%,transparent_100%)] [mask-image:radial-gradient(ellipse_72%_82%_at_50%_50%,#000_72%,transparent_100%)] lg:[-webkit-mask-image:radial-gradient(ellipse_56%_62%_at_50%_52%,#000_38%,rgba(0,0,0,0.45)_64%,transparent_86%)] lg:[mask-image:radial-gradient(ellipse_56%_62%_at_50%_52%,#000_38%,rgba(0,0,0,0.45)_64%,transparent_86%)]';

// Mobile only: feather the square photo edges and multiply-blend into the cream section
const SERUM_MOBILE_BLEND =
  'max-lg:[-webkit-mask-image:radial-gradient(ellipse_68%_72%_at_50%_50%,black_55%,transparent_92%)] max-lg:[mask-image:radial-gradient(ellipse_68%_72%_at_50%_50%,black_55%,transparent_92%)] max-lg:mix-blend-multiply';

export default function LaunchpadSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rm = !!useReducedMotion();
  const isDesktop = useIsDesktop();
  const [open, setOpen] = useState<null | 'A' | 'B' | 'S'>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const close = () => setOpen(null);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start end', 'end end'] });
  const sp = useSpring(scrollYProgress, { stiffness: 85, damping: 24, mass: 0.45 });

  // Beat 1 (0.0 -> 0.24): full-screen #EDE1CE sheet overtakes Section 2
  const sheetY = useTransform(sp, [0, 0.24], ['12%', '0%']);

  // Beat 2 (0.26 -> 0.54): Serum starts dead-center in viewport, then glides to the vertical middle of the right side
  const serumRight = useTransform(sp, [0.26, 0.54], ['50%', '0%']);
  const serumX = useTransform(sp, [0.26, 0.54], ['50%', '0%']);
  const serumScale = useTransform(sp, [0.26, 0.54], [1.26, 1.08]);

  // Beat 2b (0.40 -> 0.60): Headline reveals on the left
  const headOpacity = useTransform(sp, [0.4, 0.6], [0, 1]);
  const headY = useTransform(sp, [0.4, 0.6], [24, 0]);
  const barScale = useTransform(sp, [0.35, 0.95], [0.15, 1]);

  // Beat 3 (0.58 -> 0.82): Mode A / Mode B cards + survey bar reveal on the left
  const actionsOpacity = useTransform(sp, [0.58, 0.8], [0, 1]);
  const actionsY = useTransform(sp, [0.58, 0.8], [28, 0]);

  return (
    <div id="launchpad" ref={containerRef} className="relative z-30 -mt-8 w-full lg:h-[300vh]">
      {/* #EDE1CE matches the exact studio cream backdrop of serum-bottle.png */}
      <motion.section
        key={isDesktop ? 'desktop' : 'mobile'}
        {...(isDesktop
          ? { style: rm ? undefined : { y: sheetY } }
          : mobileReveal(rm))}
        className="relative flex w-full items-center overflow-hidden rounded-t-[32px] bg-[#EDE1CE] py-12 shadow-[0_-20px_60px_rgba(24,36,29,0.2)] sm:rounded-t-[44px] sm:py-16 lg:sticky lg:top-0 lg:min-h-screen lg:py-10"
      >
        <div className="relative mx-auto w-full max-w-[86rem] px-4 sm:px-8 lg:px-10">
          {/* SERUM STAGE: y: '-50%' inside Framer Motion keeps it vertically centered both in middle & on right */}
          <motion.div
            {...(isDesktop
              ? {
                  style: rm
                    ? { y: '-50%' }
                    : { right: serumRight, x: serumX, y: '-50%', scale: serumScale },
                }
              : mobileReveal(rm))}
            className="relative z-20 mx-auto mb-6 flex w-full max-w-[380px] items-center justify-center sm:max-w-[460px] lg:absolute lg:top-1/2 lg:mb-0 lg:w-[40%] lg:max-w-[540px]"
          >
            {!imgFailed ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src="/serum-bottle.png"
                alt="AURELIA Botanics Vitamin C Serum with golden micro-glitter pool and pipette"
                onError={() => setImgFailed(true)}
                className={`h-auto max-h-[220px] w-full object-contain sm:max-h-[260px] lg:max-h-none ${SERUM_MASK_CLASSES} ${SERUM_MOBILE_BLEND}`}
              />
            ) : (
              <div className="flex h-72 w-full items-center justify-center text-center font-serif text-xl italic text-[#31473A]">
                AURELIA Botanics Serum
              </div>
            )}
          </motion.div>

          {/* LEFT COLUMN: Headline + Mode A / Mode B cards + survey bar */}
          <div className="relative z-10 mr-auto w-full min-w-0 lg:w-[58%]">
            <motion.div
              {...(isDesktop
                ? { style: rm ? undefined : { opacity: headOpacity, y: headY } }
                : mobileReveal(rm))}
            >
              <div className="mb-3 h-1 w-24 overflow-hidden rounded-full bg-[#23262F]/10" aria-hidden>
                <motion.div
                  className="h-full origin-left rounded-full bg-[#31473A]"
                  style={{ scaleX: rm || !isDesktop ? 1 : barScale }}
                />
              </div>

              <h2 className="max-w-xl text-3xl font-semibold leading-tight tracking-tight text-[#23262F] sm:text-4xl lg:text-[2.75rem]">
                Choose a storefront and{' '}
                <span style={SERIF} className="font-serif font-normal italic text-[#31473A]">
                  explore it freely
                </span>
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#23262F]/85">
                Open both versions of <strong className="font-semibold text-[#23262F]">AURELIA Botanics</strong> below, browse the four products and 60% flash sale, then record your trust rating.
              </p>
            </motion.div>
            <motion.div
              {...(isDesktop
                ? { style: rm ? undefined : { opacity: actionsOpacity, y: actionsY } }
                : mobileReveal(rm, 0.1))}
              className="mt-5 space-y-3.5"
            >
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                {/* MODE A CARD */}
                <div className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#3E1907]/15 bg-white/85 shadow-sm backdrop-blur-md">
                  <div>
                    <div className="relative h-32 w-full overflow-hidden bg-[#F4EDE4] sm:h-36">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/hero-stage.png"
                        alt="AURELIA Botanics Mode A Storefront Preview"
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 top-0 bg-red-600/95 py-1 text-center font-mono text-[9px] font-bold tracking-wider text-white">
                        ⚡ 60% FLASH SALE — HURRY!
                      </div>
                      <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-[#3E1907] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#FDF6EF] shadow">
                        <Lock size={9} /> MODE A
                      </span>
                    </div>

                    <div className="p-4 pb-0">
                      <h3 className="text-base font-semibold text-[#23262F] sm:text-lg">
                        Static &amp; High-Urgency
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#23262F]/80">
                        Flat storefront where the 60% flash sale is loud, dense, and urgent.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-3.5">
                    <button
                      onClick={() => setOpen('A')}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#3E1907] max-lg:min-h-[44px] px-5 py-2.5 text-sm font-semibold text-[#FDF6EF] transition hover:bg-[#2B1104] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E1907]"
                    >
                      Explore Mode A <ArrowUpRight size={16} />
                    </button>
                  </div>
                </div>

                {/* MODE B CARD */}
                <div className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#31473A]/20 bg-white/90 shadow-md backdrop-blur-md">
                  <div>
                    <div className="relative h-32 w-full overflow-hidden bg-[#F4EDE4] sm:h-36">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/hero-stage.png"
                        alt="AURELIA Botanics Mode B Storefront Preview"
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#31473A]/30 via-transparent to-transparent" />
                      <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-[#31473A] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#FDF6EF] shadow">
                        <Sparkles size={9} /> MODE B
                      </span>
                    </div>

                    <div className="p-4 pb-0">
                      <h3 className="text-base font-semibold text-[#23262F] sm:text-lg">
                        Kinetic 3D Visual Treat
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#23262F]/80">
                        Tilting, rotating 3D vessels with the same 60% sale in a calm editorial showcase.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-3.5">
                    <button
                      onClick={() => setOpen('B')}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#31473A] max-lg:min-h-[44px] px-5 py-2.5 text-sm font-semibold text-[#FDF6EF] transition hover:bg-[#24352B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31473A]"
                    >
                      Explore Mode B <ArrowUpRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* SURVEY STRIP */}
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#23262F]/10 bg-white/80 px-4 py-3 backdrop-blur-md sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2.5">
                  <ClipboardList className="shrink-0 text-[#31473A]" size={18} />
                  <p className="min-w-0 break-words text-xs font-medium text-[#23262F] sm:text-sm">
                    Finished exploring? Share your impressions in a six-question survey.
                  </p>
                </div>
                <button
                  onClick={() => setOpen('S')}
                  className="shrink-0 rounded-full border border-[#31473A] bg-[#FDF6EF] max-lg:min-h-[44px] px-4 py-1.5 text-xs font-semibold text-[#31473A] transition hover:bg-[#31473A] hover:text-[#FDF6EF] sm:text-sm"
                >
                  Take Study Survey
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {open === 'A' && <ModeAModal onClose={close} />}
      {open === 'B' && <ModeBModal onClose={close} />}
      {open === 'S' && <SurveyModal onClose={close} />}
    </div>
  );
}