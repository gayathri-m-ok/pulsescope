'use client';
import { motion, MotionValue } from 'framer-motion';

export type VesselKind = 'serum' | 'facewash' | 'cream' | 'spf';
const serif = { fontFamily: 'var(--font-serif), Georgia, serif' } as const;

function Grad({ id, a, b, c }: { id: string; a: string; b: string; c: string }) {
  return (
    <linearGradient id={id} x1="0" x2="1">
      <stop offset="0" stopColor={a} /><stop offset=".4" stopColor={b} /><stop offset="1" stopColor={c} />
    </linearGradient>
  );
}

function Label({ y, color }: { y: number; color: string }) {
  return (
    <g textAnchor="middle" fill={color}>
      <text x="60" y={y} fontSize="11" fontWeight="600" letterSpacing="1.6" style={serif}>AURELIA</text>
      <text x="60" y={y + 13} fontSize="10" fontStyle="italic" style={serif}>Botanics</text>
    </g>
  );
}

export default function Vessel({ kind, lift, className = '' }: { kind: VesselKind; lift?: MotionValue<number>; className?: string }) {
  return (
    <svg viewBox="0 0 120 300" className={`h-auto w-full overflow-visible ${className}`} role="img" aria-label={`AURELIA Botanics ${kind}`}>
      <defs>
        <Grad id="v-blush" a="#EBB9B6" b="#FBE3DF" c="#D79A9C" />
        <Grad id="v-pearl" a="#E8C6D0" b="#FFF1F4" c="#D7B0BD" />
        <Grad id="v-plum" a="#4A1D38" b="#8A3F62" c="#3A1530" />
        <Grad id="v-gold" a="#B8863F" b="#F4DDA1" c="#A97A35" />
        <Grad id="v-peach" a="#E9B58F" b="#FBDDBF" c="#D99E78" />
        <linearGradient id="v-gloss" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".25" stopColor="#fff" stopOpacity=".7" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity=".2" />
        </linearGradient>
        <filter id="v-blur"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx="60" cy="293" rx="42" ry="6" fill="#241023" opacity=".45" filter="url(#v-blur)" />

      {kind === 'serum' && (<>
        <rect x="18" y="118" width="84" height="172" rx="16" fill="url(#v-blush)" />
        <rect x="58" y="124" width="4" height="120" rx="2" fill="#fff" opacity=".45" />
        <rect x="30" y="172" width="60" height="72" rx="5" fill="#fff" opacity=".8" />
        <Label y={202} color="#6a3d52" />
        <rect x="38" y="104" width="44" height="20" rx="4" fill="url(#v-gold)" />
        <rect x="25" y="126" width="9" height="158" rx="4.5" fill="url(#v-gloss)" />
        <motion.g style={{ y: lift }}>
          <rect x="52" y="44" width="16" height="64" rx="8" fill="#fff" opacity=".55" />
          <rect x="44" y="4" width="32" height="48" rx="16" fill="url(#v-gold)" />
          <rect x="50" y="10" width="6" height="34" rx="3" fill="#fff" opacity=".45" />
        </motion.g>
      </>)}

      {kind === 'facewash' && (<>
        <path d="M28 40 H92 L86 252 H34 Z" fill="url(#v-pearl)" />
        <rect x="28" y="30" width="64" height="14" rx="3" fill="#D7B0BD" />
        {[36, 42, 48, 54, 60, 66, 72, 78, 84].map((x) => <line key={x} x1={x} y1="32" x2={x} y2="43" stroke="#fff" strokeOpacity=".35" />)}
        <rect x="34" y="248" width="52" height="42" rx="8" fill="url(#v-gold)" />
        <rect x="38" y="120" width="44" height="76" rx="5" fill="#fff" opacity=".78" />
        <Label y={152} color="#6a3d52" />
        <path d="M36 50 L42 244" stroke="url(#v-gloss)" strokeWidth="9" />
      </>)}

      {kind === 'cream' && (<>
        <rect x="14" y="190" width="92" height="98" rx="22" fill="url(#v-plum)" />
        <rect x="8" y="148" width="104" height="46" rx="11" fill="url(#v-gold)" />
        <rect x="8" y="148" width="104" height="8" rx="4" fill="#fff" opacity=".35" />
        <rect x="26" y="214" width="68" height="44" rx="5" fill="none" stroke="#F4DDA1" strokeOpacity=".8" />
        <Label y={232} color="#F5DDB0" />
        <rect x="20" y="198" width="12" height="82" rx="6" fill="url(#v-gloss)" />
      </>)}

      {kind === 'spf' && (<>
        <rect x="38" y="36" width="44" height="42" rx="9" fill="url(#v-pearl)" />
        <rect x="46" y="74" width="28" height="10" fill="#D99E78" />
        <rect x="24" y="82" width="72" height="208" rx="24" fill="url(#v-peach)" />
        <rect x="34" y="150" width="52" height="84" rx="5" fill="#fff" opacity=".8" />
        <Label y={182} color="#7a4a35" />
        <text x="60" y="222" textAnchor="middle" fontSize="9" fontWeight="700" fill="#B26A44">SPF 50+</text>
        <rect x="31" y="92" width="11" height="188" rx="5.5" fill="url(#v-gloss)" />
      </>)}
    </svg>
  );
}