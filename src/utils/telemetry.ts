'use client';

import { useEffect } from 'react';

/**
 * Lightweight, privacy-safe session telemetry for the PulseScope testbed.
 * Everything lives in sessionStorage (cleared when the tab closes). No personal data,
 * cookies or fingerprinting: just an anonymous random session code and four counters.
 */

export type CheckoutSimulated = 'None' | 'Mode A' | 'Mode B' | 'Both';

export interface Telemetry {
  sessionId: string;
  modeASeconds: number;
  modeBSeconds: number;
  rotations3D: number;
  checkoutSimulated: CheckoutSimulated;
}

const KEYS = {
  sessionId: 'pulsescope_session_id',
  modeASeconds: 'pulsescope_mode_a_seconds',
  modeBSeconds: 'pulsescope_mode_b_seconds',
  rotations3D: 'pulsescope_rotations_3d',
  checkout: 'pulsescope_checkout_simulated',
} as const;

// Used only if sessionStorage is blocked (for example some private-browsing modes)
const memory: Record<string, string> = {};

function read(key: string): string | null {
  try {
    if (typeof window !== 'undefined') {
      const value = window.sessionStorage.getItem(key);
      if (value !== null) return value;
    }
  } catch {
    // fall through to memory
  }
  return key in memory ? memory[key] : null;
}

function write(key: string, value: string) {
  memory[key] = value;
  try {
    if (typeof window !== 'undefined') window.sessionStorage.setItem(key, value);
  } catch {
    // memory copy is kept
  }
}

function readNumber(key: string): number {
  const n = parseFloat(read(key) || '0');
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function createSessionId(): string {
  // No look-alike characters (0/O, 1/I) so the code is easy to read back
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);

  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }

  return `PS-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

/** Returns this browser session's ID (PS-XXXXXX), creating it on first use. */
export function getSessionId(): string {
  const existing = read(KEYS.sessionId);
  if (existing) return existing;

  const id = createSessionId();
  write(KEYS.sessionId, id);
  return id;
}

/** Snapshot of the session's ID and objective interaction metrics. */
export function getTelemetry(): Telemetry {
  const checkout = read(KEYS.checkout);

  return {
    sessionId: getSessionId(),
    modeASeconds: Math.round(readNumber(KEYS.modeASeconds)),
    modeBSeconds: Math.round(readNumber(KEYS.modeBSeconds)),
    rotations3D: Math.round(readNumber(KEYS.rotations3D)),
    checkoutSimulated:
      checkout === 'Mode A' || checkout === 'Mode B' || checkout === 'Both' ? checkout : 'None',
  };
}

/** Adds time spent inside Mode A or Mode B (seconds can be fractional). */
export function addModeSeconds(mode: 'A' | 'B', sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return;

  const key = mode === 'A' ? KEYS.modeASeconds : KEYS.modeBSeconds;
  write(key, String(readNumber(key) + sec));
}

/** Counts one drag interaction on a 3D bottle. */
export function increment3DRotation() {
  write(KEYS.rotations3D, String(readNumber(KEYS.rotations3D) + 1));
}

/** Marks that a simulated order was completed in Mode A or Mode B. */
export function recordCheckout(mode: 'A' | 'B') {
  const next: CheckoutSimulated = mode === 'A' ? 'Mode A' : 'Mode B';
  const current = getTelemetry().checkoutSimulated;

  if (current === 'None') write(KEYS.checkout, next);
  else if (current !== next) write(KEYS.checkout, 'Both');
}

/**
 * Counts the seconds a Mode modal stays open. Time is paused while the browser tab is
 * hidden and saved when the modal closes (unmounts) or the page is left.
 */
export function useModeTimer(mode: 'A' | 'B') {
  useEffect(() => {
    let last = Date.now();
    let running = !document.hidden;

    const flush = () => {
      const now = Date.now();
      if (running) addModeSeconds(mode, (now - last) / 1000);
      last = now;
    };

    const onVisibility = () => {
      flush();
      running = !document.hidden;
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);

    return () => {
      flush();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
    };
  }, [mode]);
}