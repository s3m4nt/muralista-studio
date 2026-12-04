'use client';

import { useState, useTransition } from 'react';
import { Button } from './button';
import { Field } from './field';
import { inviteUser } from '@/app/actions/invites';

export function InviteForm() {
  const [open, setOpen] = useState(false);
  const [caretaker, setCaretaker] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setDone(null);
    const form = e.currentTarget;
    const data = new FormData(form);

    start(async () => {
      const res = await inviteUser({
        email: String(data.get('email') ?? ''),
        fullName: String(data.get('fullName') ?? ''),
        caretaker,
        origin: window.location.origin,
      });
      if (res.ok) {
        form.reset();
        setDone(res.message);
        setOpen(false);
      } else setError(res.error);
    });
  }

  return (
    <div className="grid gap-[var(--space-4)]">
      {done && (
        <p role="status" className="t-body-sm text-brand-500">
          {done} They set their own password when they follow the link.
        </p>
      )}

      {!open ? (
        <Button variant="secondary" onClick={() => setOpen(true)} className="justify-self-start">
          Invite someone
        </Button>
      ) : (
        <form onSubmit={submit} className="grid gap-[var(--space-4)]">
          <Field id="invite-name" name="fullName" label="Name" required autoFocus />
          <Field id="invite-email" name="email" type="email" label="Email" required
            help="They get a link, set their own password, and nobody hands over a password." />

          <label className="flex min-h-[44px] cursor-pointer items-center gap-[var(--space-3)]">
            <input
              type="checkbox"
              checked={caretaker}
              onChange={(e) => setCaretaker(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-500)]"
            />
            <span className="t-body-sm text-state-danger">
              Caretaker: can see restricted material and invite others
            </span>
          </label>

          {error && <p role="alert" className="t-caption text-state-danger">Error: {error}</p>}

          <div className="flex items-center gap-[var(--space-4)]">
            <Button type="submit" disabled={pending}>
              {pending ? 'Sending' : 'Send invitation'}
            </Button>
            <button type="button" onClick={() => { setOpen(false); setError(null); }}
              className="t-body-sm min-h-[44px] text-ink-secondary hover:text-ink-primary">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
