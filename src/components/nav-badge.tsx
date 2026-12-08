// A small count beside a nav label. Renders nothing at zero.
export function NavBadge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <>
      <span
        aria-hidden
        className="ml-[var(--space-2)] inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--brand-500)] px-[6px] text-[11px] font-semibold leading-none text-ink-inverse"
      >
        {count > 99 ? '99+' : count}
      </span>
      <span className="sr-only"> ({count} open)</span>
    </>
  );
}
