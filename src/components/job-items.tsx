'use client';

import { useState, useTransition } from 'react';
import { EditableField } from './editable-field';
import { Attribution } from './attribution';
import { Button } from './button';
import { Field } from './field';
import { addJobItem, removeJobItem, type ItemKind } from '@/app/actions/job-items';

export type JobItem = {
  id: string;
  version: number;
  kind: ItemKind;
  description: string;
  supplier: string | null;
  quantity: number | null;
  unit: string | null;
  unit_cost: number | null;
  line_total: number | null;
  rental_start: string | null;
  rental_end: string | null;
  is_cost_confirmed: boolean;
  is_ordered: boolean;
  notes: string | null;
  updated_at: string | null;
  editor: { full_name: string | null; initials: string | null; avatar_color: string | null } | null;
};

const GROUPS: { kind: ItemKind; title: string; blurb: string }[] = [
  { kind: 'material', title: 'Materials', blurb: 'Paint, primer, sealer, consumables.' },
  { kind: 'equipment_rental', title: 'Equipment rentals', blurb: 'On hire, priced by the day or week.' },
  { kind: 'service', title: 'Services', blurb: 'Surface prep, lifts, hauling, anything subcontracted.' },
];

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function JobItems({
  items, orgId, projectId, path,
}: {
  items: JobItem[];
  orgId: string;
  projectId: string;
  path: string;
}) {
  const card =
    'rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)]';

  const total = items.reduce((sum, i) => sum + Number(i.line_total ?? 0), 0);
  // An estimate must not read as a fact. One unconfirmed line makes the whole
  // total an estimate, and the label says so.
  const allConfirmed = items.length > 0 && items.every((i) => i.is_cost_confirmed);

  return (
    <div className="mt-[var(--space-5)] grid gap-[var(--space-10)]">
      {GROUPS.map((g) => {
        const rows = items.filter((i) => i.kind === g.kind);
        const sub = rows.reduce((sum, i) => sum + Number(i.line_total ?? 0), 0);
        const subConfirmed = rows.length > 0 && rows.every((i) => i.is_cost_confirmed);

        return (
          <section key={g.kind}>
            <div className="flex flex-wrap items-baseline gap-x-[var(--space-5)] gap-y-[var(--space-2)]">
              <h3 className="t-heading-lg text-ink-primary">{g.title}</h3>
              <p className="t-body-sm text-ink-muted">{g.blurb}</p>
              {rows.length > 0 && (
                <p className="t-body-sm ml-auto text-ink-secondary">
                  {money.format(sub)}
                  {!subConfirmed && (
                    <span className="t-caption ml-[var(--space-2)] italic text-ink-muted">
                      estimated
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="mt-[var(--space-5)] grid gap-[var(--space-5)] sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((i) => (
                <div key={i.id} className={`grid gap-[var(--space-4)] ${card}`}>
                  <EditableField table="job_items" id={i.id} version={i.version}
                    column="description" value={i.description} label="Description" path={path} />
                  <EditableField table="job_items" id={i.id} version={i.version}
                    column="supplier" value={i.supplier} label="Supplier" path={path} />

                  <div className="grid gap-[var(--space-4)] sm:grid-cols-2">
                    <EditableField table="job_items" id={i.id} version={i.version}
                      column="quantity" value={i.quantity} label="Quantity" cast="number" path={path} />
                    <EditableField table="job_items" id={i.id} version={i.version}
                      column="unit" value={i.unit} label="Unit"
                      placeholder={i.kind === 'equipment_rental' ? 'day, week' : 'gallon, sheet'}
                      path={path} />
                  </div>

                  <EditableField table="job_items" id={i.id} version={i.version}
                    column="unit_cost" value={i.unit_cost} label="Unit cost" cast="number" path={path} />

                  {/* Generated in the database from quantity and unit cost, so
                      it is shown rather than offered for editing. */}
                  <div className="overflow-hidden rounded-[var(--radius-md)] border border-border-subtle">
                    <p className="t-caption border-b border-border-subtle bg-surface-sunken px-[var(--space-3)] py-[var(--space-2)] text-ink-muted">
                      Line total
                    </p>
                    <p className="t-body px-[var(--space-3)] py-[var(--space-3)] text-ink-primary">
                      {money.format(Number(i.line_total ?? 0))}
                    </p>
                  </div>

                  {i.kind === 'equipment_rental' && (
                    <div className="grid gap-[var(--space-4)] sm:grid-cols-2">
                      <EditableField table="job_items" id={i.id} version={i.version}
                        column="rental_start" value={i.rental_start} label="On hire from"
                        cast="date" path={path} />
                      <EditableField table="job_items" id={i.id} version={i.version}
                        column="rental_end" value={i.rental_end} label="Due back"
                        cast="date" path={path} />
                    </div>
                  )}

                  <EditableField table="job_items" id={i.id} version={i.version}
                    column="is_cost_confirmed" value={i.is_cost_confirmed}
                    label="Cost confirmed with supplier" cast="boolean" path={path} />
                  <EditableField table="job_items" id={i.id} version={i.version}
                    column="is_ordered" value={i.is_ordered}
                    label="Ordered" cast="boolean" path={path} />

                  <EditableField table="job_items" id={i.id} version={i.version}
                    column="notes" value={i.notes} label="Notes" multiline
                    placeholder="No notes" path={path} />

                  <Attribution by={i.editor} at={i.updated_at} />
                  <RemoveButton id={i.id} label={i.description} path={path} />
                </div>
              ))}

              <AddCard className={card} kind={g.kind} orgId={orgId}
                projectId={projectId} path={path} title={g.title} />
            </div>
          </section>
        );
      })}

      {items.length > 0 && (
        <p className="t-heading-sm border-t border-border-subtle pt-[var(--space-5)] text-ink-primary">
          Job total {money.format(total)}
          {!allConfirmed && (
            <span className="t-body-sm ml-[var(--space-3)] italic text-ink-muted">
              estimated, not all costs confirmed
            </span>
          )}
        </p>
      )}
    </div>
  );
}

function AddCard({
  className, kind, orgId, projectId, path, title,
}: {
  className: string;
  kind: ItemKind;
  orgId: string;
  projectId: string;
  path: string;
  title: string;
}) {
  const [adding, setAdding] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await addJobItem({ orgId, projectId, kind, description, path });
      if (res.ok) {
        setDescription('');
        setAdding(false);
      } else setError(res.error);
    });
  }

  const noun = kind === 'equipment_rental' ? 'rental' : kind === 'service' ? 'service' : 'material';

  return (
    <div className={`${className} grid content-start gap-[var(--space-4)]`}>
      {adding ? (
        <form onSubmit={submit} className="grid gap-[var(--space-4)]">
          <Field id={`add-${kind}`} label="Description" required autoFocus
            value={description} onChange={(e) => setDescription(e.target.value)}
            help="Quantity and cost are filled in on the line once it exists." />
          {error && <p role="alert" className="t-caption text-state-danger">Error: {error}</p>}
          <div className="flex items-center gap-[var(--space-4)]">
            <Button type="submit" disabled={pending}>
              {pending ? 'Adding' : `Add ${noun}`}
            </Button>
            <button type="button" onClick={() => setAdding(false)}
              className="t-body-sm min-h-[44px] text-ink-secondary hover:text-ink-primary">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="t-body-sm text-ink-secondary">
            Add a line to {title.toLowerCase()}.
          </p>
          <Button variant="secondary" onClick={() => setAdding(true)}
            className="justify-self-start">
            Add {noun}
          </Button>
        </>
      )}
    </div>
  );
}

function RemoveButton({ id, label, path }: { id: string; label: string; path: string }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div>
      <button
        onClick={() => start(async () => {
          const res = await removeJobItem({ id, path });
          if (!res.ok) setErr(res.error);
        })}
        disabled={pending}
        className="t-body-sm min-h-[44px] text-ink-muted hover:text-state-danger"
      >
        {pending ? 'Removing' : `Remove ${label}`}
      </button>
      {err && <p role="alert" className="t-caption text-state-danger">Error: {err}</p>}
    </div>
  );
}
