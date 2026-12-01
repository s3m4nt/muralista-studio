type Editor = {
  full_name: string | null;
  initials: string | null;
  avatar_color: string | null;
} | null;

function when(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// Who last touched this record, and when. The data comes from the database
// trigger, so it is there whatever route the change arrived by.
export function Attribution({ by, at }: { by: Editor; at: string | null }) {
  const stamp = when(at);
  if (!by && !stamp) return null;

  return (
    <p className="t-caption flex items-center gap-[var(--space-2)] text-ink-muted">
      {by && (
        <span
          aria-hidden
          className="inline-flex h-5 w-5 items-center justify-center rounded-[var(--radius-pill)] text-[9px] font-semibold text-ink-inverse"
          style={{ backgroundColor: by.avatar_color ?? 'var(--brand-500)' }}
        >
          {by.initials ?? '?'}
        </span>
      )}
      <span>
        {by?.full_name ? `Last edited by ${by.full_name}` : 'Last edited'}
        {stamp ? `, ${stamp}` : ''}
      </span>
    </p>
  );
}
