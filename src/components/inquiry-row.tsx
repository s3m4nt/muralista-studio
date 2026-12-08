'use client';

import { useState, useTransition } from 'react';
import { setInquiryHandled } from '@/app/actions/inquiries';
import { BRAND } from '@/lib/brand';

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  org: string | null;
  message: string;
  handled: boolean;
  handled_at: string | null;
  created_at: string;
};

export function InquiryRow({ inquiry }: { inquiry: Inquiry }) {
  const [handled, setHandled] = useState(inquiry.handled);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function toggle() {
    const next = !handled;
    setHandled(next);
    setError(null);
    start(async () => {
      const res = await setInquiryHandled({ id: inquiry.id, handled: next });
      if (!res.ok) {
        setHandled(!next);
        setError(res.error);
        return;
      }
      // The header's count lives outside this page, so tell it.
      window.dispatchEvent(new Event('inquiries:changed'));
    });
  }

  const when = new Date(inquiry.created_at).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });

  return (
    <article
      className={`rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)] ${
        handled ? 'opacity-60' : ''
      }`}
    >
      <div className="flex flex-wrap items-baseline gap-x-[var(--space-4)] gap-y-[var(--space-1)]">
        <h2 className="t-heading-sm text-ink-primary">{inquiry.name}</h2>
        {inquiry.org && <p className="t-body-sm text-ink-muted">{inquiry.org}</p>}
        <p className="t-caption ml-auto text-ink-muted">{when}</p>
      </div>

      <a
        href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: your message to ${BRAND.name}`)}`}
        className="t-body-sm mt-[var(--space-1)] inline-flex min-h-[44px] items-center text-brand-500 hover:underline"
      >
        {inquiry.email}
      </a>

      <p className="t-body mt-[var(--space-3)] whitespace-pre-wrap text-ink-secondary">
        {inquiry.message}
      </p>

      <label className="mt-[var(--space-4)] flex min-h-[44px] cursor-pointer items-center gap-[var(--space-3)]">
        <input
          type="checkbox"
          checked={handled}
          disabled={pending}
          onChange={toggle}
          className="h-4 w-4 accent-[var(--brand-500)]"
        />
        <span className="t-body-sm text-ink-primary">Replied to</span>
      </label>

      {error && <p role="alert" className="t-caption text-state-danger">Error: {error}</p>}
    </article>
  );
}
