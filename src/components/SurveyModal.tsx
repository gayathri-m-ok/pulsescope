'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2, CheckCircle2 } from 'lucide-react';
import { submitToGoogleSheets } from '@/data/mockData';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { getTelemetry } from '@/utils/telemetry';

const CELLS = [
  'Mode A: Static + High-Urgency Storefront',
  'Mode B: Calm Editorial + 3D Storefront',
  'No strong preference',
];

const PAYMENT_TRUST_OPTIONS = [
  'Mode B — Transparent total + Cash on Delivery (COD) felt safer',
  'Mode A — Urgent discount banner motivated faster checkout',
  'Both felt equally trustworthy',
];

const PRODUCTS = ['Facewash', 'Serum', 'Night Cream', 'Sunscreen'];

function Scale({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={label}>
            {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={`h-11 w-11 rounded-full border text-sm font-medium transition ${
            value === n
              ? 'border-[#22D3EE] bg-[#22D3EE] font-semibold text-[#07090E] shadow-[0_0_20px_rgba(34,211,238,0.35)]'
              : 'border-white/20 bg-white/[0.04] text-white/85 hover:border-white/50 hover:bg-white/10'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

export default function SurveyModal({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [a, setA] = useState({
    q1: '',
    q2: 0,
    q3: 0,
    q4: '',
    q5: '',
    q6: '',
  });
    const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [sessionId, setSessionId] = useState('');
  useBodyScrollLock();

  useEffect(() => {
    setMounted(true);

    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', esc);

    return () => {
      window.removeEventListener('keydown', esc);
    };
  }, [onClose]);

  const ready = Boolean(a.q1 && a.q2 && a.q3 && a.q4 && a.q5);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setState('loading');

    // Objective, anonymous interaction metrics sent alongside the self-report answers
    const telemetry = getTelemetry();
    setSessionId(telemetry.sessionId);

    try {
      const r = await submitToGoogleSheets({
        type: 'HCI_2X2_SURVEY',
        ...a,
        ...telemetry,
      });

      try {
        const existing = JSON.parse(
          window.localStorage.getItem('pulsescope_survey_responses') || '[]'
        );
        existing.push({ timestamp: new Date().toISOString(), ...a, ...telemetry });
        window.localStorage.setItem(
          'pulsescope_survey_responses',
          JSON.stringify(existing)
        );
      } catch {
        // Ignore storage restrictions
      }

      setState(r.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  };

  const chip = (on: boolean) =>
    `min-w-0 break-words rounded-xl border px-4 py-3 text-left text-sm transition max-lg:min-h-[44px] ${
      on
        ? 'border-[#22D3EE] bg-[#22D3EE]/15 font-medium text-white shadow-[0_0_20px_rgba(34,211,238,0.12)]'
        : 'border-white/15 bg-white/[0.03] text-white/80 hover:border-white/35 hover:bg-white/[0.06] hover:text-white'
    }`;

  if (!mounted) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Study survey"
            className="fixed inset-0 z-[200] h-[100dvh] w-screen overflow-y-auto overscroll-contain bg-[#07090E]/95 p-4 text-white backdrop-blur-xl sm:p-8"
    >
      <div className="mx-auto my-2 max-w-2xl max-lg:mb-[max(1.25rem,env(safe-area-inset-bottom))] rounded-3xl border border-white/15 bg-[#0C101A] p-5 text-white shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
              Within-Subjects Evaluation
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-white">
              Post-Task Study Survey
            </h2>
            <p className="mt-1 text-sm text-white/65">
              Six short questions comparing cognitive fluency, urgency pressure, and checkout trust.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close survey"
            className="rounded-full border border-white/15 bg-white/5 p-2 text-white/80 transition hover:bg-white/15 hover:text-white max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
          >
            <X size={16} />
          </button>
        </div>

        {state === 'done' ? (
          <div className="py-16 text-center">
            <CheckCircle2 className="mx-auto text-emerald-400" size={46} />
            <p className="mt-4 text-xl font-semibold text-white">
              Response recorded in real time
            </p>
            <p className="mt-1.5 text-sm text-white/65">
              Thank you for contributing to the PulseScope UX study.
            </p>
            {sessionId && (
              <p className="mx-auto mt-4 w-fit rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] tracking-wide text-white/60">
                Session ID: {sessionId}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-7 rounded-full bg-white max-lg:min-h-[44px] px-7 py-2.5 text-sm font-semibold text-[#07090E] transition hover:bg-white/90"
            >
              Return to Case Study
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-7">
            <fieldset>
              <legend className="mb-3 text-sm font-medium text-white">
                1. Which storefront experience felt calmer and easier to evaluate?
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {CELLS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setA({ ...a, q1: c })}
                    className={chip(a.q1 === c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-white">
                2. How strongly did countdown timers and scarcity badges in Mode A create pressure or reduce trust?{' '}
                <span className="text-white/55">(1 = not at all, 5 = very strongly)</span>
              </legend>
              <Scale
                label="Clutter and urgency effect on trust"
                value={a.q2}
                onChange={(n) => setA({ ...a, q2: n })}
              />
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-white">
                3. Rate cognitive fluency (ease of reading ingredients, benefits &amp; hierarchy) in Mode B.{' '}
                <span className="text-white/55">(1 = poor, 5 = effortless)</span>
              </legend>
              <Scale
                label="Mode B cognitive fluency and comprehension"
                value={a.q3}
                onChange={(n) => setA({ ...a, q3: n })}
              />
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-white">
                4. How did the checkout &amp; payment options affect your purchase confidence?
              </legend>
              <div className="grid gap-2.5">
                {PAYMENT_TRUST_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setA({ ...a, q4: opt })}
                    className={chip(a.q4 === opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-white">
                5. Which interactive 3D product showcase in Mode B helped you inspect the product best?
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                {PRODUCTS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setA({ ...a, q5: c })}
                    className={chip(a.q5 === c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="q6" className="mb-2.5 block text-sm font-medium text-white">
                6. One-line qualitative observation{' '}
                <span className="text-white/55">(optional)</span>
              </label>
              <input
                id="q6"
                maxLength={200}
                placeholder="e.g., Rotating the 3D bottle to read back ingredients felt much more trustworthy..."
                value={a.q6}
                onChange={(e) => setA({ ...a, q6: e.target.value })}
                className="w-full min-w-0 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#22D3EE] focus:outline-none"
              />
            </div>

            {state === 'error' && (
              <p className="text-xs text-red-400">
                Could not reach Google Sheets. Check your .env.local webhook URL and try again.
              </p>
            )}

            <button
              type="submit"
              disabled={!ready || state === 'loading'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-semibold text-[#07090E] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {state === 'loading' ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Submitting...
                </>
              ) : (
                'Submit Survey Response'
              )}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}