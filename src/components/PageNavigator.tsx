'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

type Mode = 'site' | 'a' | 'b';

// Each entry lists the ids a section may have; the first one found is used.
const SECTION_IDS: Record<Mode, readonly (readonly string[])[]> = {
  site: [
    ['hero', 'top'],
    ['briefing'],
    ['launchpad'],
    ['factors-1', 'factors-part-1'],
    ['factors-2', 'factors-part-2'],
    ['insights'],
  ],
  a: [
    ['mode-a-hero'],
    ['mode-a-products'],
    ['mode-a-flash-sale'],
    ['mode-a-about'],
    ['mode-a-footer'],
  ],
  b: [
    ['mode-b-hero'],
    ['mode-b-about'],
    ['mode-b-products'],
    ['mode-b-flash-sale'],
    ['mode-b-journey'],
    ['mode-b-contact'],
  ],
};

const CONTAINER_ID: Record<'a' | 'b', string> = {
  a: 'mode-a-scroll-container',
  b: 'mode-b-scroll-container',
};

function getSections(mode: Mode): HTMLElement[] {
  const found: HTMLElement[] = [];

  for (const ids of SECTION_IDS[mode]) {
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

/** The element that scrolls for this mode, or null for the window. */
function getContainer(mode: Mode): HTMLElement | null {
  return mode === 'site' ? null : document.getElementById(CONTAINER_ID[mode]);
}

/** Works out which surface is active and whether the navigator should hide. */
function detect(): { mode: Mode; hidden: boolean } {
  const html = document.documentElement;

  // Checkout / bag drawers (Mode A + Mode B)
  if (document.querySelector('[data-bag-drawer]')) return { mode: 'site', hidden: true };

  if (document.getElementById(CONTAINER_ID.a)) return { mode: 'a', hidden: false };
  if (document.getElementById(CONTAINER_ID.b)) return { mode: 'b', hidden: false };

  // Survey / Case Study drawer: scroll is locked or flagged, but no storefront is open
  const locked = html.dataset.modalOpen !== undefined || html.style.overflow === 'hidden';
  return { mode: 'site', hidden: locked };
}

export default function PageNavigator() {
  const [state, setState] = useState<{ mode: Mode; hidden: boolean }>({
    mode: 'site',
    hidden: false,
  });
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(SECTION_IDS.site.length);
  const frame = useRef<number | null>(null);
  const { mode, hidden } = state;

  // Re-detect the active surface whenever modals mount/unmount
  useEffect(() => {
    const sync = () => {
      const next = detect();
      setState((prev) =>
        prev.mode === next.mode && prev.hidden === next.hidden ? prev : next
      );
    };

    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.body, { childList: true, subtree: true });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-modal-open'],
    });

    return () => observer.disconnect();
  }, []);

  const measure = useCallback(() => {
    const sections = getSections(mode);
    const container = getContainer(mode);
    setCount(sections.length);

    const base = container ? container.getBoundingClientRect().top : 0;
    const viewH = container ? container.clientHeight : window.innerHeight;

    let active = 0;
    sections.forEach((el, i) => {
      if (el.getBoundingClientRect().top - base <= viewH * 0.35) active = i;
    });
    setIndex(active);
  }, [mode]);

  // Track the current section inside whichever container is scrolling
  useEffect(() => {
    const target: HTMLElement | Window = getContainer(mode) ?? window;

    const onScroll = () => {
      if (frame.current !== null) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        measure();
      });
    };

    measure();
    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      target.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [mode, measure]);

  const step = (delta: 1 | -1) => {
    const sections = getSections(mode);
    if (!sections.length) return;

    const container = getContainer(mode);
    const base = container ? container.getBoundingClientRect().top : 0;

    let target = Math.min(sections.length - 1, Math.max(0, index + delta));

    // Pressing Up while partway down a section first returns to that section's start
    if (delta === -1 && sections[index] && sections[index].getBoundingClientRect().top - base < -120) {
      target = index;
    }

    const el = sections[target];
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';

    if (!container) {
      el.scrollIntoView({ behavior, block: 'start' });
      return;
    }

    // Mode A has a sticky top bar that would otherwise cover the section heading
    const stickyOffset =
      mode === 'a' && target > 0
        ? (container.firstElementChild as HTMLElement | null)?.getBoundingClientRect().height ?? 0
        : 0;

    container.scrollTo({
      top: container.scrollTop + (el.getBoundingClientRect().top - base) - stickyOffset,
      behavior,
    });
  };

  if (hidden) return null;

  const btn =
    'flex h-11 w-11 items-center justify-center text-[#FDF6EF] transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FDF6EF] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent';

  // Storefront modals sit at z-[100] (Mode B) and z-[9999] (Mode A), so float above them
  const z = mode === 'site' ? 'z-[55]' : 'z-[10001]';

  return (
    <div
      role="group"
      aria-label={
        mode === 'a'
          ? 'Mode A section navigation'
          : mode === 'b'
            ? 'Mode B section navigation'
            : 'Page section navigation'
      }
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 ${z} flex flex-col overflow-hidden rounded-full border border-white/30 bg-[#31473A]/90 shadow-[0_10px_30px_-8px_rgba(49,71,58,0.6)] backdrop-blur-md sm:bottom-6 sm:left-6 lg:hidden`}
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