'use client';

import { useEffect, useState } from 'react';

export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function toTop() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      // Hidden from everything, not just sight, until it is usable.
      hidden={!shown}
      className="fixed bottom-[var(--space-5)] right-[var(--space-5)] z-30 inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-pill)] border border-border-strong bg-surface-raised text-ink-primary shadow-[var(--shadow-md)] transition-colors hover:border-ink-primary"
    >
      <span aria-hidden className="text-lg leading-none">&uarr;</span>
    </button>
  );
}
