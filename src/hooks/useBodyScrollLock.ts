'use client';

import { useEffect } from 'react';

export function useBodyScrollLock(): void {
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevAttr = document.documentElement.getAttribute('data-modal-open');

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.setAttribute('data-modal-open', 'true');

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (prevAttr === null) {
        document.documentElement.removeAttribute('data-modal-open');
      } else {
        document.documentElement.setAttribute('data-modal-open', prevAttr);
      }
    };
  }, []);
}
