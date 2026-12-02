'use client';

import { useState, useTransition } from 'react';
import { EditableField } from './editable-field';
import { RecordVersion } from './record-version';
import { Attribution } from './attribution';
import { Button } from './button';
import { Field } from './field';
import { addContact, removeContact } from '@/app/actions/contacts';

export type Contact = {
  id: string;
  version: number;
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  school_id: string | null;
  project_id: string | null;
  updated_at: string | null;
  editor: { full_name: string | null; initials: string | null; avatar_color: string | null } | null;
};

export function Contacts({
  contacts, orgId, projectId, path,
}: {
  contacts: Contact[];
  orgId: string;
  projectId: string;
  path: string;
}) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  // Uncontrolled: five fields, one read on submit, no state to keep in sync.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    const read = (k: string) => String(data.get(k) ?? '').trim();

    start(async () => {
      const res = await addContact({
        orgId,
        projectId,
        path,
        name: read('name'),
        role: read('role'),
        email: read('email'),
        phone: read('phone'),
        notes: read('notes'),
      });
      if (res.ok) {
        form.reset();
        setAdding(false);
      } else setError(res.error);
    });
  }

  const card =
    'rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)]';

  return (
    <div className="mt-[var(--space-5)] grid gap-[var(--space-5)] sm:grid-cols-2 xl:grid-cols-3">
      {contacts.map((c) => (
        <RecordVersion key={c.id} version={c.version}>
        <div className={`grid gap-[var(--space-4)] ${card}`}>
          <EditableField table="contacts" id={c.id} version={c.version}
            column="name" value={c.name} label="Name" path={path} />
          <EditableField table="contacts" id={c.id} version={c.version}
            column="role" value={c.role} label="Role" placeholder="Not set" path={path} />
          <EditableField table="contacts" id={c.id} version={c.version}
            column="email" value={c.email} label="Email" placeholder="Not set"
            link="email" path={path} />
          <EditableField table="contacts" id={c.id} version={c.version}
            column="phone" value={c.phone} label="Phone" placeholder="Not set"
            link="tel" path={path} />
          <EditableField table="contacts" id={c.id} version={c.version}
            column="notes" value={c.notes} label="Notes" multiline
            placeholder="No notes" path={path} />
          <Attribution by={c.editor} at={c.updated_at} />
          <RemoveButton id={c.id} name={c.name} path={path} />
        </div>
        </RecordVersion>
      ))}

      <div className={`${card} grid content-start gap-[var(--space-4)]`}>
        {adding ? (
          <form onSubmit={submit} className="grid gap-[var(--space-4)]">
            <Field id="new-contact-name" name="name" label="Name" required autoFocus />
            <Field id="new-contact-role" name="role" label="Role"
              help="Site contact, supplier, facilities, subcontractor." />
            <Field id="new-contact-email" name="email" type="email" label="Email" />
            <Field id="new-contact-phone" name="phone" type="tel" label="Phone" />
            <div>
              <label htmlFor="new-contact-notes" className="t-label block text-ink-secondary">
                Notes
              </label>
              <textarea
                id="new-contact-notes"
                name="notes"
                rows={3}
                className="t-body mt-[var(--space-2)] w-full rounded-[var(--radius-md)] border border-border-strong bg-surface-raised p-[var(--space-3)] text-ink-primary"
              />
            </div>
            {error && <p role="alert" className="t-caption text-state-danger">Error: {error}</p>}
            <div className="flex items-center gap-[var(--space-4)]">
              <Button type="submit" disabled={pending}>
                {pending ? 'Adding' : 'Add contact'}
              </Button>
              <button type="button" onClick={() => setAdding(false)}
                className="t-body-sm min-h-[44px] text-ink-secondary hover:text-ink-primary">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <Button variant="secondary" onClick={() => setAdding(true)}
            className="justify-self-start">
            Add contact
          </Button>
        )}
      </div>
    </div>
  );
}

function RemoveButton({ id, name, path }: { id: string; name: string; path: string }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div>
      <button
        onClick={() => start(async () => {
          const res = await removeContact({ id, path });
          if (!res.ok) setErr(res.error);
        })}
        disabled={pending}
        className="t-body-sm min-h-[44px] text-ink-muted hover:text-state-danger"
      >
        {pending ? 'Removing' : `Remove ${name}`}
      </button>
      {err && <p role="alert" className="t-caption text-state-danger">Error: {err}</p>}
    </div>
  );
}
