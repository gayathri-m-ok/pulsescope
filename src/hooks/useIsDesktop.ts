'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(min-width: 1024px)';

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

/**
 * true on >= 1024px (scroll-linked choreography), false below (simple reveal).
 * Server snapshot is `false`, so the mobile layout is what first renders.
 */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}

/** Lightweight entrance reveal used on viewports < 1024px. */
export function mobileReveal(rm: boolean, delay = 0) {
  return {
    initial: rm ? (false as const) : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.55, ease: 'easeOut' as const, delay },
  };
}
