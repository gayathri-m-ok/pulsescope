'use client';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import type { VesselType } from '@/data/mockData';

interface Props { type: VesselType; c1: string; c2: string; className?: string; }

export default function Vessel({ type, c1, c2, className = '' }: Props) {
  const rm = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [16, -16]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-26, 26]), { stiffness: 120, damping: 14 });
  const glare = useTransform(mx, [-1, 1], [-30, 30]);
  const gid = `g-${type}-${c1.replace('#', '')}`;

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const leave = () => { mx.set(0); my.set(0); };

  return (
    <div className={`select-none ${className}`} style={{ perspective: 900 }} onPointerMove={move} onPointerLeave={leave}>
      <motion.div
        animate={rm ? undefined : { rotateY: [-14, 14, -14], y: [0, -10, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}>
          <svg viewBox="0 0 200 320" className="mx-auto h-full max-h-[360px] w-full" role="img" aria-label={`${type} product render`}>
            <defs>
              <linearGradient id={gid} x1="0" x2="1">
                <stop offset="0" stopColor={c2} /><stop offset=".35" stopColor={c1} /><stop offset="1" stopColor={c2} />
              </linearGradient>
              <linearGradient id={`${gid}-cap`} x1="0" x2="1">
                <stop offset="0" stopColor="#2b2f3a" /><stop offset=".4" stopColor="#6b7280" /><stop offset="1" stopColor="#1f2430" />
              </linearGradient>
              <linearGradient id={`${gid}-glass`} x1="0" x2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".05" /><stop offset=".3" stopColor="#fff" stopOpacity=".55" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity=".15" />
              </linearGradient>
              <filter id={`${gid}-blur`}><feGaussianBlur stdDeviation="6" /></filter>
            </defs>
            <ellipse cx="100" cy="302" rx="62" ry="9" fill="#000" opacity=".5" filter={`url(#${gid}-blur)`} />
            {type === 'tube' && (<>
              <path d="M52 70 H148 L140 270 Q100 286 60 270 Z" fill={`url(#${gid})`} />
              <rect x="64" y="270" width="72" height="20" rx="6" fill={`url(#${gid}-cap)`} />
              <rect x="50" y="52" width="100" height="22" rx="4" fill={c2} />
              <rect x="70" y="130" width="60" height="70" rx="6" fill="#fff" opacity=".85" />
              <circle cx="100" cy="150" r="9" fill={c2} /><rect x="80" y="170" width="40" height="4" rx="2" fill={c2} opacity=".6" />
              <path d="M58 76 L66 262" stroke={`url(#${gid}-glass)`} strokeWidth="14" />
            </>)}
            {type === 'dropper' && (<>
              <rect x="88" y="20" width="24" height="50" rx="12" fill={`url(#${gid}-cap)`} />
              <rect x="82" y="62" width="36" height="26" rx="4" fill={`url(#${gid}-cap)`} />
              <rect x="50" y="88" width="100" height="200" rx="20" fill={`url(#${gid})`} opacity=".92" />
              <rect x="68" y="150" width="64" height="76" rx="6" fill="#fff" opacity=".85" />
              <circle cx="100" cy="172" r="8" fill={c2} /><rect x="80" y="196" width="40" height="4" rx="2" fill={c2} opacity=".6" />
              <rect x="58" y="96" width="16" height="184" rx="8" fill={`url(#${gid}-glass)`} />
            </>)}
            {type === 'jar' && (<>
              <rect x="30" y="150" width="140" height="130" rx="22" fill={`url(#${gid})`} />
              <rect x="24" y="108" width="152" height="52" rx="12" fill={`url(#${gid}-cap)`} />
              <rect x="56" y="188" width="88" height="52" rx="6" fill="#fff" opacity=".85" />
              <circle cx="100" cy="206" r="7" fill={c2} /><rect x="76" y="222" width="48" height="4" rx="2" fill={c2} opacity=".6" />
              <rect x="38" y="158" width="18" height="114" rx="9" fill={`url(#${gid}-glass)`} />
              <rect x="32" y="114" width="14" height="40" rx="7" fill="#fff" opacity=".18" />
            </>)}
            {type === 'bottle' && (<>
              <rect x="80" y="30" width="40" height="34" rx="8" fill={`url(#${gid}-cap)`} />
              <rect x="90" y="62" width="20" height="18" fill={c2} />
              <path d="M62 82 H138 Q150 82 150 96 V278 Q150 290 138 290 H62 Q50 290 50 278 V96 Q50 82 62 82 Z" fill={`url(#${gid})`} />
              <rect x="68" y="150" width="64" height="80" rx="6" fill="#fff" opacity=".85" />
              <text x="100" y="186" textAnchor="middle" fontSize="18" fontWeight="700" fill={c2}>SPF</text>
              <text x="100" y="208" textAnchor="middle" fontSize="16" fontWeight="700" fill={c2}>50+</text>
              <rect x="58" y="92" width="16" height="190" rx="8" fill={`url(#${gid}-glass)`} />
            </>)}
            <motion.ellipse cx="100" cy="160" rx="10" ry="90" fill="#fff" opacity=".1" style={{ x: glare }} />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
