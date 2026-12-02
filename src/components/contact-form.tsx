'use client';

import { useState, useTransition } from 'react';
import { Field } from './field';
import { Button } from './button';
import { submitInquiry } from '@/app/actions/inquiries';

export const CONTACT_EMAIL = 'bdy-dev@proton.me';

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (k: string) => String(data.get(k) ?? '');

    start(async () => {
      const res = await submitInquiry({
        name: read('name'),
        email: read('email'),
        org: read('org'),
        message: read('message'),
        website: read('website'),
      });
      if (res.ok) {
        form.reset();
        setSent(true);
      } else setError(res.error);
    });
  }

  if (sent) {
    return (
      <div role="status" className="mt-[var(--space-8)] max-w-[30rem]">
        <p className="t-heading-sm text-ink-primary">Thank you, that reached us.</p>
        <p className="t-body mt-[var(--space-3)] text-ink-secondary">
          We read everything and reply ourselves. If it is urgent,{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand-500 hover:underline">
            {CONTACT_EMAIL}
          </a>{' '}
          goes straight to Brian.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="t-body-sm mt-[var(--space-4)] min-h-[44px] text-ink-secondary underline underline-offset-4 hover:text-ink-primary"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-[var(--space-8)] max-w-[30rem]">
      <div className="grid gap-[var(--space-5)] sm:grid-cols-2">
        <Field id="contact-name" name="name" label="Name" autoComplete="name" required />
        <Field id="contact-org" name="org" label="School or organization"
          autoComplete="organization" />
      </div>

      <div className="mt-[var(--space-5)]">
        <Field id="contact-email" name="email" type="email" label="Email"
          autoComplete="email" required />
      </div>

      <div className="mt-[var(--space-5)]">
        <label htmlFor="contact-message" className="t-label block text-ink-secondary">
          What do you have in mind?
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          maxLength={5000}
          className="t-body mt-[var(--space-2)] w-full rounded-[var(--radius-md)] border border-border-strong bg-surface-raised p-[var(--space-3)] text-ink-primary"
        />
      </div>

      {/* Honeypot. Hidden from people, irresistible to bots. Not display:none,
          which some bots check for. */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <p role="alert" className="t-body-sm mt-[var(--space-4)] text-state-danger">
          {error}
        </p>
      )}

      <div className="mt-[var(--space-6)] flex flex-wrap items-center gap-[var(--space-5)]">
        <Button type="submit" disabled={pending}>
          {pending ? 'Sending' : 'Send message'}
        </Button>
        <p className="t-caption max-w-[22ch] text-ink-muted">
          Goes straight to us. No mail app needed.
        </p>
      </div>
    </form>
  );
}
