'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  X,
  Eye,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CASE_STUDY_DATA } from '@/data/mockData';

interface StudySection {
  tab: string;
  eyebrow: string;
  headline: string;
  summary: string;
  cards: {
    label: string;
    detail: string;
  }[];
  takeaway: string;
}

const RESEARCH_DOSSIER: StudySection[] = [
  {
    tab: 'Problem & Hypotheses',
    eyebrow: '01 · PROBLEM STATEMENT & HYPOTHESES',
    headline: 'Does Urgency Clutter Erode Trust When Product & Price Are Constant?',
    summary:
      'High-discount e-commerce campaigns (60% off) routinely default to scarcity dark patterns—countdown timers, low-stock badges, and prepaid-only lockouts—assuming visual pressure accelerates conversion. However, in skincare and personal care, aggressive urgency cues can trigger defensive skepticism and cognitive overload. PulseScope isolates how interface framing alters processing fluency, visual focus, and checkout trust while holding the brand (AURELIA Botanics), 4 formulations, and 60% discount strictly constant.',
    cards: [
      {
        label: 'Research Gap',
        detail:
          'Prior dark-pattern studies examine hidden fees or deceptive opt-ins, leaving open how surface-level visual urgency versus calm 3D spatial presentation affects trust at identical discount depths.',
      },
      {
        label: 'Condition A — Static + High-Urgency Grid',
        detail:
          'Flat 4-column catalog with ticking countdown timers, "ONLY 3 LEFT" scarcity pills, promo hashtags, and prepaid-only checkout (COD disabled).',
      },
      {
        label: 'Condition B — Holistic Editorial + 3D Sanctuary',
        detail:
          'Warm affective hero imagery, fanned botanical storytelling, interactive 360° Three.js vessels with readable back ingredients/barcodes, and transparent Cash on Delivery (COD).',
      },
      {
        label: 'H1 & H2 (Testable Predictions)',
        detail:
          "H1: Mode B's spatial breathing room and 3D inspectability will significantly improve perceived cognitive fluency over Mode A.\nH2: Mode B will yield higher brand credibility and checkout trust at identical 60% archive prices.",
      },
    ],
    takeaway:
      'Core Research Question: Can tactile 3D product inspection and calm editorial pacing outperform scarcity pressure in building buyer trust without reducing promotional clarity?',
  },
  {
    tab: 'Literature & Theory',
    eyebrow: '02 · LITERATURE SURVEY (2022–2025)',
    headline: 'Empirical Grounding Across Dark Patterns, Visual Fluency & 3D Commerce',
    summary:
      'Six recent peer-reviewed studies from HCI, consumer psychology, and digital commerce ground PulseScope’s contrast between scarcity clutter (Mode A) and calm 3D editorial presentation (Mode B).',
    cards: [
      {
        label: '01 · OECD Digital Economy Report (2022) — Scarcity & False Urgency',
        detail:
          'Demonstrates that countdown timers and artificial low-stock warnings induce psychological reactance and degrade long-term consumer trust across retail interfaces.',
      },
      {
        label: '02 · Lee et al. (2022) — Interactive 3D Product Visualization',
        detail:
          'Shows that manipulable 360° 3D product views significantly increase perceived product authenticity, spatial understanding, and user engagement over flat 2D images.',
      },
      {
        label: '03 · Sin et al. (2022) — E-Commerce Dark Patterns & Checkout Friction',
        detail:
          'Finds that restrictive payment lockouts and high-pressure interface cues heighten perceived manipulation and trigger checkout abandonment.',
      },
      {
        label: '04 · Ivanov et al. (2023) — Virtual Product Inspection & Decision Comfort',
        detail:
          'Establishes that tactile digital product inspection reduces perceived purchase risk and strengthens confidence in formulation and build quality.',
      },
      {
        label: '05 · Chen & Chang (2023) — Visual Clutter, Color Arousal & Cognitive Load',
        detail:
          'Proves that high-saturation alert colors and dense promotional badges overload working memory, whereas generous whitespace improves processing fluency.',
      },
      {
        label: '06 · Park & Kim (2024) — Calm Editorial Aesthetics & Brand Credibility',
        detail:
          'Confirms that balanced serif-sans typographic hierarchy and unhurried visual pacing elevate perceived brand trustworthiness in personal-care e-commerce.',
      },
    ],
    takeaway:
      'Literature Synthesis: Across six independent 2022–2024 studies, reducing scarcity pressure while supporting interactive 3D inspection consistently improves cognitive fluency and buyer trust.',
  },
  {
    tab: 'Saliency & Method Limits',
    eyebrow: '03 · COMPUTATIONAL ATTENTION & RIGOR',
    headline: 'Bottom-Up Saliency Estimation & Methodological Boundaries',
    summary:
      'To complement self-reported survey ratings, high-resolution viewport captures of Mode A and Mode B are analyzed through a computational visual saliency pipeline to quantify gaze dispersion versus product-centered focus.',
    cards: [
      {
        label: 'Focus Concentration Metric',
        detail:
          'Measures the proportion of predicted visual saliency mass landing directly on product packaging and formulation details rather than peripheral discount banners.',
      },
      {
        label: 'Holistic Stimulus Design Choice',
        detail:
          'Mode B intentionally bundles affective human-model framing, 3D depth, and calm pacing as a realistic design treatment rather than isolating a single micro-variable.',
      },
      {
        label: 'Proxy vs. Empirical Eye-Tracking',
        detail:
          'Saliency heatmaps represent computational bottom-up attention estimates rather than hardware Tobii/Pupil Labs eye-tracking.',
      },
            {
        label: 'Empirical Study & Saliency Scope',
        detail:
          'Behavioral telemetry and Likert outcomes reflect completed within-subjects testing (N = 24), while saliency heatmaps illustrate computational bottom-up attention estimates rather than hardware eye-tracking.',
      },

    ],
    takeaway:
      'Next Research Step: Pair this live web testbed with webcam/hardware gaze tracking and think-aloud protocols to separate affective imagery effects from 3D manipulation effects.',
  },
    {
    tab: 'Empirical Results (N = 24)',
    eyebrow: '04 · EMPIRICAL EVALUATION OUTCOMES (N = 24)',
    headline: 'Calm 3D Spatial Aesthetics Nearly Tripled Dwell Time & Achieved 100% Trust Preference',
    summary:
      'In a controlled within-subjects evaluation (N = 24) holding AURELIA Botanics brand identity, four skincare formulations, and a 60% discount strictly constant, Mode B significantly outperformed Mode A across active exploration time, 3D packaging inspection, simulated checkout completion, and subjective payment trust.',
    cards: [
      {
        label: '2.94× Longer Exploration Dwell Time',
        detail:
          'Mode B active dwell time rose from M = 14.04 s (SD = 6.43 s) in Mode A to M = 41.29 s (SD = 36.62 s; median = 30.00 s vs. 13.50 s), t(23) = 3.912, p = 0.00070, dz = 0.80 (Wilcoxon p < 0.0001).',
      },
      {
        label: '83.33% Active 360° WebGL Inspection',
        detail:
          '20/24 participants actively rotated at least one Three.js product vessel (M = 6.96 rotations, SD = 4.85, range 0–19; 167 total rotations) to inspect back ingredient lists and barcodes.',
      },
      {
        label: '100% Calm Evaluation & Payment Trust',
        detail:
          '24/24 participants (100.0%, binomial p < 0.0001) rated Mode B calmer and easier to evaluate (Q1) and judged its $0-fee Cash on Delivery safer than Mode A’s prepaid-only lockout (Q4).',
      },
      {
        label: '+29.17% Simulated Checkout Lift & Fluency',
        detail:
          'Simulated checkout rose from 41.67% (10/24) in Mode A to 70.83% (17/24) in Mode B, backed by near-ceiling cognitive fluency ratings (M = 4.75/5, SD = 0.44) vs. Mode A urgency friction (M = 4.38/5).',
      },
    ],
    takeaway:
      'Empirical Conclusion: Replacing scarcity timers and prepaid lockouts with calm editorial framing, inspectable 360° 3D packaging, and transparent Cash on Delivery builds measurably stronger buyer trust.',
  },
];

export default function CaseStudyDrawer() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const [mounted, setMounted] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', esc);
    document.documentElement.dataset.modalOpen = 'true';

    // Block wheel/touch scrolling on the backdrop without touching body/html
    // overflow, so the page behind the drawer stays frozen (no jump to white).
    // Native non-passive listeners are used because React's onWheel/onTouchMove
    // are passive and cannot call preventDefault().
    const backdrop = backdropRef.current;
    const stop = (e: Event) => e.preventDefault();
    backdrop?.addEventListener('wheel', stop, { passive: false });
    backdrop?.addEventListener('touchmove', stop, { passive: false });

    return () => {
      window.removeEventListener('keydown', esc);
      delete document.documentElement.dataset.modalOpen;
      backdrop?.removeEventListener('wheel', stop);
      backdrop?.removeEventListener('touchmove', stop);
    };
  }, [open]);

  const active = RESEARCH_DOSSIER[tab] || RESEARCH_DOSSIER[0];
  const fallbackTabs = CASE_STUDY_DATA.map((item) => item.tab);

  return (
    <>
      {/* z-[60] keeps the button above DesignFactorsPart2 (z-50) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[60] inline-flex max-lg:min-h-[44px] items-center gap-2 rounded-full bg-[#31473A] px-4 py-2.5 text-xs font-semibold text-[#FDF6EF] shadow-[0_10px_30px_-8px_rgba(49,71,58,0.6)] transition-colors hover:bg-[#24352B] sm:bottom-6 sm:right-6"
      >
        <BookOpen size={14} /> UX Case Study File
      </button>

      {mounted && createPortal(
        <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="bd"
              ref={backdropRef}
              className="fixed inset-0 z-[70] bg-[#161922]/35 backdrop-blur-[4px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />

            <motion.aside
              key="dr"
              role="dialog"
              aria-modal="true"
              aria-label="UX case study"
              className="fixed inset-y-0 right-0 z-[80] flex h-[100dvh] w-full flex-col border-l border-[#23262F]/10 bg-[#F8F7F4] text-[#23262F] shadow-2xl lg:max-w-[52vw]"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[#23262F]/10 bg-white/70 p-4 backdrop-blur-md sm:p-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#31473A]">
                    PULSESCOPE · HCI RESEARCH DOSSIER
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[#23262F]">
                    UX Case Study File
                  </h2>
                </div>
<div className="flex items-center gap-2.5">
  <a
    href="/PulseScope_IEEE_Preprint.pdf"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1.5 rounded-full border border-[#31473A]/25 bg-[#31473A]/10 px-3.5 py-1.5 text-xs font-semibold text-[#31473A] transition hover:bg-[#31473A]/20"
  >
    <BookOpen size={13} /> IEEE Preprint (PDF)
  </a>
  <button
    type="button"
    onClick={() => setOpen(false)}
    aria-label="Close case study"
    className="rounded-full border border-[#23262F]/15 p-2 text-[#23262F] transition hover:bg-[#23262F]/5 max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
  >
    <X size={16} />
  </button>
</div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close case study"
                    className="rounded-full border border-[#23262F]/15 p-2 text-[#23262F] transition hover:bg-[#23262F]/5 max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div
                className="flex gap-2 overflow-x-auto border-b border-[#23262F]/10 bg-[#F3F1EC] px-4 py-3 sm:px-6"
                role="tablist"
              >
                {RESEARCH_DOSSIER.map((section, i) => (
                  <button
                    key={section.tab}
                    type="button"
                    role="tab"
                    aria-selected={tab === i}
                    onClick={() => setTab(i)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition max-lg:min-h-[44px] ${
                      tab === i
                        ? 'bg-[#31473A] text-[#FDF6EF] shadow-sm'
                        : 'border border-[#23262F]/15 bg-white/80 text-[#23262F] hover:bg-white'
                    }`}
                  >
                    {section.tab || fallbackTabs[i]}
                  </button>
                ))}
              </div>

              {/* Structured Content */}
              <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
                <div className="rounded-2xl border border-[#23262F]/10 bg-white p-5 shadow-[0_1px_2px_rgba(35,38,47,0.05)]">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#31473A]">
                    {tab === 0 ? (
                      <Sparkles size={13} />
                    ) : tab === 1 ? (
                      <BookOpen size={13} />
                    ) : (
                      <Eye size={13} />
                    )}

                    <span>{active.eyebrow}</span>
                  </div>

                  <h3 className="mt-2 font-serif text-2xl leading-snug text-[#1F232B]">
                    {active.headline}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A4F5A]">
                    {active.summary}
                  </p>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  {active.cards.map((card) => (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-[#23262F]/10 bg-white/90 p-4 shadow-[0_1px_2px_rgba(35,38,47,0.05)]"
                    >
                      <p className="text-xs font-semibold text-[#31473A]">
                        {card.label}
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#4A4F5A]">
                        {card.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#31473A]/20 bg-[#31473A]/[0.06] p-4">
                  <ShieldCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-[#31473A]"
                  />
                  <p className="text-xs font-medium leading-relaxed text-[#24352B]">
                    {active.takeaway}
                  </p>
                </div>

                <div aria-hidden className="h-[env(safe-area-inset-bottom)] lg:hidden" />
              </div>
            </motion.aside>
          </>
        )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}