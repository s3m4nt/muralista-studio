'use client';

import { useState } from 'react';
import { Field } from './field';
import { Button } from './button';

export const CONTACT_EMAIL = 'bdy-dev@proton.me';

// No mail service is wired up yet, so the form hands the message to the
// visitor's own email client rather than pretending to deliver it. Swap the
// submit handler for a server action once there is somewhere to put an
// inquiry; the markup does not change.
export function ContactForm() {
  const [handedOff, setHandedOff] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? '').trim();

    const name = read('name');
    const org = read('org');
    const email = read('email');
    const message = read('message');

    const subject = org ? `Mural inquiry: ${org}` : 'Mural inquiry';
    const body = [message, '', '--', name, org, email]
      .filter((line, i) => line !== '' || i === 1)
      .join('\n');

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setHandedOff(true);
  }

  return (
    <form onSubmit={onSubmit} className="mt-[var(--space-8)] max-w-[30rem]">
      <div className="grid gap-[var(--space-5)] sm:grid-cols-2">
        <Field id="contact-name" name="name" label="Name" autoComplete="name" required />
        <Field
          id="contact-org"
          name="org"
          label="School or organization"
          autoComplete="organization"
        />
      </div>

      <div className="mt-[var(--space-5)]">
        <Field
          id="contact-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          required
        />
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
          className="t-body mt-[var(--space-2)] w-full rounded-[var(--radius-md)] border border-border-strong bg-surface-raised p-[var(--space-3)] text-ink-primary"
        />
      </div>

      <div className="mt-[var(--space-6)] flex flex-wrap items-center gap-[var(--space-5)]">
        <Button type="submit">Send message</Button>
        <p className="t-caption max-w-[22ch] text-ink-muted">
          Opens your email app with the message ready to send.
        </p>
      </div>

      <p aria-live="polite" className="t-body-sm mt-[var(--space-4)] text-brand-500">
        {handedOff
          ? 'Handed to your email app. If nothing opened, write to ' +
            CONTACT_EMAIL +
            ' directly.'
          : ''}
      </p>
    </form>
  );
}
