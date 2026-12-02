'use client';

import { useState, useTransition } from 'react';
import { STATUSES, STATUS, type ProjectStatus } from '@/lib/status';
import { setProjectStatus } from '@/app/actions/projects';

export function StatusPicker({
  id, value, path,
}: {
  id: string;
  value: ProjectStatus;
  path: string;
}) {
  const [current, setCurrent] = useState<ProjectStatus>(value);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function change(next: ProjectStatus) {
    const previous = current;
    setCurrent(next);
    setError(null);
    start(async () => {
      const res = await setProjectStatus({ id, status: next, path });
      if (!res.ok) {
        setCurrent(previous);
        setError(res.error);
      }
    });
  }

  return (
    <div>
      {/* The dot is decoration beside a real label, never the only carrier of
          the meaning: colour alone fails for anyone who cannot tell these
          eight apart. */}
      <div className="flex items-center justify-center gap-[var(--space-3)]">
        <span
          aria-hidden
          className={`h-[10px] w-[10px] shrink-0 rounded-full ${STATUS[current].dot}`}
        />
        <label htmlFor={`status-${id}`} className="sr-only">
          Project status
        </label>
        <select
          id={`status-${id}`}
          value={current}
          disabled={pending}
          onChange={(e) => change(e.target.value as ProjectStatus)}
          className="t-body-sm min-h-[44px] rounded-[var(--radius-md)] border border-border-subtle bg-surface-raised px-[var(--space-3)] text-center font-medium text-ink-primary hover:border-border-strong disabled:opacity-60"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS[s].label}</option>
          ))}
        </select>
      </div>

      {/* A native select is as wide as its longest option, so a short label
          like "Installed" would otherwise sit left with the chevron stranded
          out at the edge. Centring the text makes that width read as
          deliberate instead of broken. */}
      <p className="t-caption mt-[var(--space-1)] text-center text-ink-muted">
        {STATUS[current].hint}
      </p>

      {error && (
        <p role="alert" className="t-caption mt-[var(--space-1)] text-state-danger">
          Error: {error}
        </p>
      )}
    </div>
  );
}
