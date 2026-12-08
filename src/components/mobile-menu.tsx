'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { NavBadge } from './nav-badge';

// The narrow-viewport nav. A native <details> for the markup, because it
// gives a real disclosure with no ARIA to get wrong, but details on its own
// closes for none of the reasons a menu should: not on a click outside, not
// on Escape, and not when a link inside it navigates. Those three are added
// here rather than reaching for a popover, which would put the panel in the
// top layer and take its positioning away from the header.
export function MobileMenu({
  items,
}: {
  items: { href: string; label: string; badge?: number }[];
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const close = () => el.removeAttribute('open');

    // pointerdown rather than click, so the menu is gone before the press
    // lands on whatever was underneath it.
    const onPointerDown = (e: PointerEvent) => {
      if (el.open && !el.contains(e.target as Node)) close();
    };

    // Tabbing out. relatedTarget is where focus is heading; null means it
    // left the document altogether, which is not a reason to close.
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (el.open && next && !el.contains(next)) close();
    };

    // Escape returns focus to the button, or it lands back on the body and
    // the next Tab starts from the top of the page.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && el.open) {
        close();
        el.querySelector('summary')?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    el.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  return (
    <details ref={ref} className="relative md:hidden">
      <summary
        aria-label="Menu"
        className="flex min-h-[44px] min-w-[44px] cursor-pointer list-none items-center justify-center text-ink-primary [[data-theme=dark]_&]:text-overlay-ink [&::-webkit-details-marker]:hidden"
      >
        <span aria-hidden className="text-xl leading-none">&#9776;</span>
      </summary>
      <nav className="absolute right-0 top-full z-30 mt-[var(--space-2)] min-w-[11rem] rounded-[var(--radius-md)] border border-border-subtle bg-surface-raised p-[var(--space-2)] shadow-[var(--shadow-md)]">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            onClick={() => ref.current?.removeAttribute('open')}
            className="t-label flex min-h-[44px] items-center rounded-[var(--radius-sm)] px-[var(--space-3)] py-[var(--space-3)] text-ink-primary hover:bg-surface-sunken"
          >
            {i.label}
            <NavBadge count={i.badge} />
          </Link>
        ))}
      </nav>
    </details>
  );
}
