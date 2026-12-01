type Props = {
  name: string | null;
  initials: string | null;
  color: string | null;
};

// Colour supports identification, it never carries it alone: the initials
// and the full name are always present.
export function Avatar({ name, initials, color }: Props) {
  return (
    <span className="inline-flex items-center gap-[var(--space-2)]">
      <span
        aria-hidden
        className="t-caption inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-pill)] font-semibold text-ink-inverse"
        style={{ backgroundColor: color ?? 'var(--brand-500)' }}
      >
        {initials ?? '?'}
      </span>
      <span className="t-label text-ink-primary">{name ?? 'Unknown'}</span>
    </span>
  );
}
