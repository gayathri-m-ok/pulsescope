'use client';
import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, MotionValue } from 'framer-motion';
import Vessel from './AureliaVessels';

type M = { vh: number; t2: number; h2: number; t3: number; h3: number; t4: number };
const cl = (n: number) => Math.min(1, Math.max(0, n));
const R = (m: M) => Math.max(1, m.h2 - m.vh);
const P = (s: number, m: M) => (s - m.t2) / R(m);

function kf(v: number, xs: number[], ys: number[]) {
  if (v <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (v <= xs[i]) {
      const t = (v - xs[i - 1]) / Math.max(1e-6, xs[i] - xs[i - 1]);
      return ys[i - 1] + (ys[i] - ys[i - 1]) * t;
    }
  }
  return ys[ys.length - 1];
}

const SZ = 'w-[clamp(60px,11vw,150px)] -translate-x-1/2 -translate-y-1/2';
const CLOUD = 'absolute rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(255,226,232,.85),rgba(240,160,185,.4)_55%,transparent_72%)] blur-[8px]';

function Drop({ q, toX }: { q: MotionValue<number>; toX: number }) {
  const x = useTransform(q, [0, 0.35, 1], ['24vw', '33vw', `${toX}vw`]);
  const y = useTransform(q, [0, 0.25, 1], ['38vh', '42vh', '70vh']);
  const opacity = useTransform(q, [0, 0.08, 0.92, 1], [0, 1, 1, 0]);
  const scale = useTransform(q, [0, 1], [0.6, 1]);
  return <motion.span className="absolute left-0 top-0 h-5 w-3.5 rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-gradient-to-b from-[#FFE2B8] to-[#E88FA3] shadow-[0_0_18px_6px_rgba(244,184,150,0.6)]" style={{ x, y, opacity, scale }} />;
}

export default function ScrollStage() {
  const rm = useReducedMotion();
  const { scrollY } = useScroll();
  const m = useRef<M>({ vh: 800, t2: 800, h2: 2080, t3: 2880, h3: 900, t4: 3780 });

  useEffect(() => {
    const measure = () => {
      const top = (id: string) => { const e = document.getElementById(id); return e ? e.getBoundingClientRect().top + window.scrollY : 0; };
      const h = (id: string) => document.getElementById(id)?.offsetHeight ?? 0;
      m.current = { vh: window.innerHeight, t2: top('briefing'), h2: h('briefing'), t3: top('launchpad'), h3: h('launchpad'), t4: top('insights') };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    const t = setTimeout(measure, 600);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); clearTimeout(t); };
  }, []);

  const useN = (f: (s: number, m: M) => number) => useTransform(scrollY, (s) => f(s, m.current));
  const vw = (v: MotionValue<number>) => useTransform(v, (n) => `${n}vw`);
  const vhU = (v: MotionValue<number>) => useTransform(v, (n) => `${n}vh`);

  // Serum (hero nest -> briefing stage -> recedes)
  const sx = vw(useN((s, k) => kf(s, [0, 0.25 * k.vh, k.t2, k.t2 + 0.85 * R(k), k.t2 + 1.1 * R(k)], [68, 68, 24, 24, 24])));
  const sy = vhU(useN((s, k) => kf(s, [0, 0.25 * k.vh, k.t2, k.t2 + 0.85 * R(k), k.t2 + 1.1 * R(k)], [50, 50, 50, 48, 46])));
  const sScale = useN((s, k) => kf(s, [0, 0.25 * k.vh, k.t2, k.t2 + 0.85 * R(k), k.t2 + 1.1 * R(k)], [1, 1, 1.3, 1.3, 0.82]));
  const sBlurN = useN((s, k) => kf(s, [k.t2 + 0.85 * R(k), k.t2 + 1.1 * R(k)], [0, 10]));
  const sBlur = useTransform(sBlurN, (b) => `blur(${b}px)`);
  const sOp = useN((s, k) => kf(s, [k.t2 + 0.85 * R(k), k.t2 + 1.1 * R(k), k.t3], [1, 0.3, 0]));
  const cap = useN((s, k) => kf(s, [k.t2 - 0.5 * k.vh, k.t2 + 0.12 * R(k), k.t2 + 0.85 * R(k), k.t2 + 1.1 * R(k)], [0, -46, -46, 0]));
  const q1 = useN((s, k) => cl((P(s, k) - 0.15) / 0.28));
  const q2 = useN((s, k) => cl((P(s, k) - 0.45) / 0.28));

  // Section 3: clouds part, sunscreen emerges
  const cLx = vw(useN((s, k) => kf(s, [k.t3 - k.vh, k.t3 - 0.1 * k.vh], [-20, -85])));
  const cRx = vw(useN((s, k) => kf(s, [k.t3 - k.vh, k.t3 - 0.1 * k.vh], [20, 85])));
  const cOp = useN((s, k) => kf(s, [k.t3 - 1.3 * k.vh, k.t3 - k.vh, k.t3 - 0.3 * k.vh, k.t3 + 0.2 * k.vh], [0, 1, 1, 0]));
  const spY = vhU(useN((s, k) => kf(s, [k.t3 - k.vh, k.t3 - 0.1 * k.vh], [84, 50])));
  const spScale = useN((s, k) => kf(s, [k.t3 - k.vh, k.t3 - 0.1 * k.vh], [0.55, 1.1]));
  const spOp = useN((s, k) => kf(s, [k.t3 - k.vh, k.t3, k.t3 + k.h3, k.t3 + k.h3 + 0.5 * k.vh], [0, 0.3, 0.3, 0]));

  // Section 4: cloud sweep, Night Cream (top-left) & Facewash (bottom-right)
  const sweepX = vw(useN((s, k) => kf(s, [k.t4 - 1.1 * k.vh, k.t4 - 0.1 * k.vh], [130, -130])));
  const sweepOp = useN((s, k) => kf(s, [k.t4 - 1.2 * k.vh, k.t4 - k.vh, k.t4 - 0.3 * k.vh, k.t4], [0, 1, 1, 0]));
  const ncX = vw(useN((s, k) => kf(s, [k.t4 - 1.0 * k.vh, k.t4 - 0.2 * k.vh], [108, 11])));
  const ncY = vhU(useN((s, k) => kf(s, [k.t4 - 1.0 * k.vh, k.t4 - 0.2 * k.vh], [70, 18])));
  const fwX = vw(useN((s, k) => kf(s, [k.t4 - 1.0 * k.vh, k.t4 - 0.2 * k.vh], [-8, 89])));
  const fwY = vhU(useN((s, k) => kf(s, [k.t4 - 1.0 * k.vh, k.t4 - 0.2 * k.vh], [40, 82])));
  const dockOp = useN((s, k) => kf(s, [k.t4 - 1.1 * k.vh, k.t4 - 0.8 * k.vh], [0, 1]));

  if (rm) {
    return (
      <div aria-hidden className="pointer-events-none absolute left-0 top-0 z-20 h-screen w-full">
        <div className="absolute left-[68vw] top-[50vh]"><div className={SZ}><Vessel kind="serum" /></div></div>
      </div>
    );
  }

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* Section 3: parting clouds + sunscreen */}
      <motion.div className="absolute left-0 top-0" style={{ x: '50vw', y: spY, scale: spScale, opacity: spOp, filter: 'blur(2px)' }}>
        <div className={SZ}><Vessel kind="spf" /></div>
      </motion.div>
      <motion.div className={`${CLOUD} left-[30vw] top-[38vh] h-[46vh] w-[56vw]`} style={{ x: cLx, opacity: cOp }} />
      <motion.div className={`${CLOUD} left-[14vw] top-[44vh] h-[46vh] w-[56vw]`} style={{ x: cRx, opacity: cOp }} />

      {/* Section 4 */}
      <motion.div className={`${CLOUD} left-0 top-[30vh] h-[60vh] w-[90vw]`} style={{ x: sweepX, opacity: sweepOp }} />
      <motion.div className="absolute left-0 top-0" style={{ x: ncX, y: ncY, opacity: dockOp }}>
        <div className={`relative ${SZ}`}><Vessel kind="cream" /><div className={`${CLOUD} left-1/2 top-[84%] h-10 w-[170%] -translate-x-1/2`} /></div>
      </motion.div>
      <motion.div className="absolute left-0 top-0" style={{ x: fwX, y: fwY, opacity: dockOp }}>
        <div className={`relative ${SZ}`}><Vessel kind="facewash" /><div className={`${CLOUD} left-1/2 top-[90%] h-10 w-[170%] -translate-x-1/2`} /></div>
      </motion.div>

      {/* Section 2: serum + droplets */}
      <motion.div className="absolute left-0 top-0" style={{ x: sx, y: sy, scale: sScale, opacity: sOp, filter: sBlur }}>
        <div className={SZ}><Vessel kind="serum" lift={cap} /></div>
      </motion.div>
      <Drop q={q1} toX={52} />
      <Drop q={q2} toX={72} />
    </div>
  );
}