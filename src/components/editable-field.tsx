'use client';

import { useState, useTransition } from 'react';
import { updateField, type Cast } from '@/app/actions/records';
import { useRecordVersion } from './record-version';
import { formatPhone, telHref } from '@/lib/phone';
import { PhoneIcon } from './icons';
import { formatUrl, httpHref } from '@/lib/url';

type Props = {
  table: string;
  id: string;
  column: string;
  value: string | number | boolean | null;
  version: number;
  label: string;
  cast?: Cast;
  multiline?: boolean;
  placeholder?: string;
  suffix?: string;
  path?: string;
  /** Render the stored value as a dialable, mailable or browsable link. */
  link?: 'tel' | 'email' | 'url';
};

// The affordance. Without it a value that happens to be editable looks
// exactly like a value that is not.
function PencilIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      focusable="false"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11.3 2.2a1.4 1.4 0 0 1 2 2L5.6 11.9l-2.8.9.9-2.8 7.6-7.8Z" />
      <path d="M10.2 3.3 12.2 5.3" />
    </svg>
  );
}

export function EditableField({
  table, id, column, value, version, label,
  cast = 'text', multiline = false, placeholder = 'Not set', suffix, path, link,
}: Props) {
  const asString = value === null || value === undefined ? '' : String(value);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(asString);
  const [current, setCurrent] = useState(asString);
  const { version: ver, setVersion: setVer } = useRecordVersion(version);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function commit(next: string) {
    setError(null);
    start(async () => {
      const res = await updateField({
        table, id, column, value: next, version: ver, cast, path,
      });
      if (res.ok) {
        setCurrent(next);
        setVer(res.version);
        setEditing(false);
      } else setError(res.error);
    });
  }

  const fieldId = `${table}-${id}-${column}`;

  // Booleans are a switch, not a text field. No edit mode.
  if (cast === 'boolean') {
    const on = current === 'true';
    return (
      <div>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-[var(--space-3)]">
          <input
            type="checkbox"
            checked={on}
            disabled={pending}
            onChange={(e) => commit(String(e.target.checked))}
            className="h-4 w-4 accent-[var(--brand-500)]"
          />
          <span className="t-body-sm text-ink-primary">{label}</span>
        </label>
        {error && <p role="alert" className="t-caption text-state-danger">Error: {error}</p>}
      </div>
    );
  }

  if (!editing) {
    const edit = () => { setDraft(current); setEditing(true); };

    const display =
      current === ''
        ? placeholder
        : (link === 'tel'
            ? formatPhone(current)
            : link === 'url'
              ? formatUrl(current)
              : current) + (suffix ? ` ${suffix}` : '');

    const href =
      current === ''
        ? null
        : link === 'tel'
          ? telHref(current)
          : link === 'email'
            ? `mailto:${current}`
            : link === 'url'
              ? httpHref(current)
              : null;

    // Only an external page leaves the app, so only it gets the new tab and
    // the mark that warns you it will.
    const external = link === 'url';

    return (
      <div className="overflow-hidden rounded-[var(--radius-md)] border border-border-subtle">
        {/* Label sits on a sunken band with a rule under it, so it reads as a
            header for the value rather than as more content. */}
        <p className="t-caption border-b border-border-subtle bg-surface-sunken px-[var(--space-3)] py-[var(--space-2)] text-ink-muted">
          {label}
        </p>
        <div className="group flex items-start">
          {/* A linked value is an anchor, not a button, so one tap dials or
              composes. The pencil is its own control beside it, because an
              anchor inside a button is neither valid nor operable. */}
          {href ? (
            <a
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer noopener' : undefined}
              className="t-body flex min-h-[44px] flex-1 items-center gap-[var(--space-2)] px-[var(--space-3)] py-[var(--space-3)] text-brand-500 hover:underline"
            >
              {link === 'tel' && <PhoneIcon className="h-[14px] w-[14px] shrink-0" />}
              {display}
              {external && (
                <>
                  <span aria-hidden>&#8599;</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </>
              )}
            </a>
          ) : (
            <button
              type="button"
              onClick={edit}
              aria-label={`Edit ${label.toLowerCase()}`}
              className="t-body min-h-[44px] flex-1 px-[var(--space-3)] py-[var(--space-3)] text-left hover:bg-surface-sunken"
            >
              {current !== ''
                ? <span className="text-ink-primary">{display}</span>
                : <span className="text-ink-muted">{placeholder}</span>}
            </button>
          )}

          <button
            type="button"
            onClick={edit}
            aria-label={`Edit ${label.toLowerCase()}`}
            className="flex min-h-[44px] w-[44px] shrink-0 items-center justify-center text-ink-muted transition-colors hover:text-brand-500 group-hover:text-brand-500"
          >
            <PencilIcon className="h-[14px] w-[14px]" />
          </button>
        </div>
      </div>
    );
  }

  const cls =
    't-body mt-[var(--space-2)] w-full rounded-[var(--radius-md)] border border-border-strong bg-surface-raised p-[var(--space-3)] text-ink-primary';
  const inputType = cast === 'number' ? 'number' : cast === 'date' ? 'date' : 'text';

  return (
    <div>
      <label htmlFor={fieldId} className="t-label block text-ink-secondary">{label}</label>

      {multiline ? (
        <textarea
          id={fieldId} autoFocus rows={4} value={draft}
          aria-invalid={error ? true : undefined}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { setDraft(current); setEditing(false); }
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit(draft);
          }}
          className={cls}
        />
      ) : (
        <input
          id={fieldId} autoFocus type={inputType} value={draft} step="any"
          aria-invalid={error ? true : undefined}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { setDraft(current); setEditing(false); }
            if (e.key === 'Enter') commit(draft);
          }}
          className={`${cls} min-h-[44px]`}
        />
      )}

      {error && <p role="alert" className="t-caption mt-[var(--space-2)] text-state-danger">Error: {error}</p>}

      <div className="mt-[var(--space-3)] flex items-center gap-[var(--space-4)]">
        <button
          onClick={() => commit(draft)} disabled={pending}
          className="t-button min-h-[44px] rounded-[var(--radius-md)] bg-brand-500 px-[var(--space-5)] text-ink-inverse disabled:opacity-50"
        >
          {pending ? 'Saving' : 'Save changes'}
        </button>
        <button
          onClick={() => { setDraft(current); setError(null); setEditing(false); }}
          className="t-body-sm min-h-[44px] text-ink-secondary hover:text-ink-primary"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
