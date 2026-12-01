'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

// Each entry lists the ids a section may have; the first one found is used.
const SECTION_IDS: readonly (readonly string[])[] = [
  ['hero', 'top'],
  ['briefing'],
  ['launchpad'],
  ['factors-1', 'factors-part-1'],
  ['factors-2', 'factors-part-2'],
  ['insights'],
];

function getSections(): HTMLElement[] {
  const found: HTMLElement[] = [];

  for (const ids of SECTION_IDS) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) {
        found.push(el);
        break;
      }
    }
  }

  return found;
}

export default function PageNavigator() {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(SECTION_IDS.length);
  const [hidden, setHidden] = useState(false);
  const frame = useRef<number | null>(null);

  const measure = useCallback(() => {
    const sections = getSections();
    setCount(sections.length);

    let active = 0;
    sections.forEach((el, i) => {
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.35) active = i;
    });
    setIndex(active);
  }, []);

  // Track the current section while scrolling
  useEffect(() => {
    const onScroll = () => {
      if (frame.current !== null) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        measure();
      });
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [measure]);

  // Hide while Mode A / Mode B / Survey / Case Study are open
  useEffect(() => {
    const html = document.documentElement;
    const sync = () =>
      setHidden(html.dataset.modalOpen !== undefined || html.style.overflow === 'hidden');

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributes: true, attributeFilter: ['style', 'data-modal-open'] });

    return () => observer.disconnect();
  }, []);

  const step = (delta: 1 | -1) => {
    const sections = getSections();
    if (!sections.length) return;

    let target = Math.min(sections.length - 1, Math.max(0, index + delta));

    // Pressing Up while partway down a section first returns to that section's start
    if (delta === -1 && sections[index] && sections[index].getBoundingClientRect().top < -120) {
      target = index;
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sections[target]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  if (hidden) return null;

  const btn =
    'flex h-10 w-10 items-center justify-center text-[#FDF6EF] transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FDF6EF] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent';

  return (
    <div
      role="group"
      aria-label="Page section navigation"
      className="fixed bottom-4 left-4 z-[55] flex flex-col overflow-hidden rounded-full border border-white/30 bg-[#31473A]/90 shadow-[0_10px_30px_-8px_rgba(49,71,58,0.6)] backdrop-blur-md sm:bottom-6 sm:left-6"
    >
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={index <= 0}
        aria-label="Scroll to previous section"
        className={btn}
      >
        <ChevronUp size={18} />
      </button>

      <span aria-hidden className="mx-2 h-px bg-white/20" />

      <button
        type="button"
        onClick={() => step(1)}
        disabled={index >= count - 1}
        aria-label="Scroll to next section"
        className={btn}
      >
        <ChevronDown size={18} />
      </button>
    </div>
  );
}