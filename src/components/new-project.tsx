'use client';

import { useState, useTransition } from 'react';
import { Button } from './button';
import { Field } from './field';
import { createProject } from '@/app/actions/projects';
import { STATUSES, STATUS, type ProjectStatus } from '@/lib/status';

export type Client = { id: string; name: string };

const NEW = '__new__';

const SELECT =
  't-body mt-[var(--space-2)] min-h-[44px] w-full rounded-[var(--radius-md)] border border-border-strong bg-surface-raised p-[var(--space-3)] text-ink-primary';

export function NewProject({ clients }: { clients: Client[] }) {
  const [open, setOpen] = useState(false);
  const [client, setClient] = useState(clients.length === 1 ? clients[0].id : '');
  const [status, setStatus] = useState<ProjectStatus>('lead');
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const creatingClient = client === NEW;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const read = (k: string) => String(data.get(k) ?? '').trim();

    start(async () => {
      // On success this redirects into the new job and never returns.
      const res = await createProject({
        name: read('name'),
        orgId: creatingClient ? '' : client,
        newClientName: creatingClient ? read('newClientName') : undefined,
        location: read('location'),
        status,
      });
      if (res && !res.ok) setError(res.error);
    });
  }

  if (!open) {
    return <Button onClick={() => setOpen(true)}>New project</Button>;
  }

  return (
    <form
      onSubmit={submit}
      className="mt-[var(--space-6)] grid w-full max-w-[520px] gap-[var(--space-5)] rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)]"
    >
      <Field id="np-name" name="name" label="Project name" required autoFocus
        help="For a school job the naming standard is the full school name plus &quot;Mural Project&quot;." />

      <div>
        <label htmlFor="np-client" className="t-label block text-ink-secondary">
          Client
        </label>
        <select
          id="np-client"
          value={client}
          onChange={(e) => setClient(e.target.value)}
          className={SELECT}
        >
          <option value="">Choose a client</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
          <option value={NEW}>New client&hellip;</option>
        </select>
      </div>

      {/* Not every job is a school district. A new client is created with the
          job rather than in a separate trip. */}
      {creatingClient && (
        <Field id="np-new-client" name="newClientName" label="New client name" required
          help="A district, a city, a library system, a business." />
      )}

      <Field id="np-location" name="location" label="Location"
        help="Street address, so the map link lands on the site." />

      <div>
        <label htmlFor="np-status" className="t-label block text-ink-secondary">
          Status
        </label>
        <div className="mt-[var(--space-2)] flex items-center gap-[var(--space-3)]">
          <span aria-hidden
            className={`h-[10px] w-[10px] shrink-0 rounded-full ${STATUS[status].dot}`} />
          <select
            id="np-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className={`${SELECT} mt-0`}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS[s].label}</option>
            ))}
          </select>
        </div>
        <p className="t-caption mt-[var(--space-2)] text-ink-muted">
          {STATUS[status].hint}
        </p>
      </div>

      {error && <p role="alert" className="t-caption text-state-danger">Error: {error}</p>}

      <div className="flex items-center gap-[var(--space-4)]">
        <Button type="submit" disabled={pending}>
          {pending ? 'Creating' : 'Create project'}
        </Button>
        <button type="button" onClick={() => { setOpen(false); setError(null); }}
          className="t-body-sm min-h-[44px] text-ink-secondary hover:text-ink-primary">
          Cancel
        </button>
      </div>
    </form>
  );
}
