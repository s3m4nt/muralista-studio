'use client';

import { useState, useTransition } from 'react';
import { EditableField } from './editable-field';
import { RecordVersion } from './record-version';
import { Attribution } from './attribution';
import { Button } from './button';
import { Field } from './field';
import {
  addWallSurface, addSatellite, removeWallSurface, removeSatellite,
} from '@/app/actions/wall';
import type { Editor } from './attribution-types';

export type Surface = {
  id: string;
  version: number;
  label: string;
  surface_type: string | null;
  width_low_ft: number | null;
  width_high_ft: number | null;
  height_low_ft: number | null;
  height_high_ft: number | null;
  area_sq_ft: number | null;
  is_field_verified: boolean;
  condition_notes: string | null;
  prep_notes: string | null;
  updated_at: string | null;
  editor: Editor | null;
};

const CARD =
  'rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)]';

export function WallSurfaces({
  surfaces, projectId, path,
}: {
  surfaces: Surface[];
  projectId: string;
  path: string;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <section>
      <div className="flex flex-wrap items-center gap-x-[var(--space-5)] gap-y-[var(--space-3)]">
        <h2 className="t-heading-lg text-ink-primary">Wall surfaces</h2>
        {!adding && (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            Add surface
          </Button>
        )}
      </div>

      <div className="mt-[var(--space-5)] grid gap-[var(--space-5)] lg:grid-cols-2">
        {adding && (
          <AddCard
            label="Surface name"
            help="Main face, left return, right return."
            action="surface"
            projectId={projectId}
            path={path}
            onDone={() => setAdding(false)}
          />
        )}

        {surfaces.map((s) => (
          <RecordVersion key={s.id} version={s.version}>
            <div className={`grid gap-[var(--space-4)] ${CARD}`}>
              <EditableField table="wall_surfaces" id={s.id} version={s.version}
                column="label" value={s.label} label="Surface" path={path} />

              <div className="grid grid-cols-2 gap-[var(--space-4)]">
                <EditableField table="wall_surfaces" id={s.id} version={s.version}
                  column="width_low_ft" value={s.width_low_ft} label="Width from"
                  cast="number" suffix="ft" placeholder="Not taken" path={path} />
                <EditableField table="wall_surfaces" id={s.id} version={s.version}
                  column="width_high_ft" value={s.width_high_ft} label="Width to"
                  cast="number" suffix="ft" placeholder="Not taken" path={path} />
                <EditableField table="wall_surfaces" id={s.id} version={s.version}
                  column="height_low_ft" value={s.height_low_ft} label="Height from"
                  cast="number" suffix="ft" placeholder="Not taken" path={path} />
                <EditableField table="wall_surfaces" id={s.id} version={s.version}
                  column="height_high_ft" value={s.height_high_ft} label="Height to"
                  cast="number" suffix="ft" placeholder="Not taken" path={path} />
              </div>

              <EditableField table="wall_surfaces" id={s.id} version={s.version}
                column="area_sq_ft" value={s.area_sq_ft} label="Area"
                cast="number" suffix="sq ft" placeholder="Not calculated" path={path} />
              <EditableField table="wall_surfaces" id={s.id} version={s.version}
                column="is_field_verified" value={s.is_field_verified}
                label="Measurements verified on site" cast="boolean" path={path} />
              <EditableField table="wall_surfaces" id={s.id} version={s.version}
                column="surface_type" value={s.surface_type} label="Surface type" path={path} />
              <EditableField table="wall_surfaces" id={s.id} version={s.version}
                column="condition_notes" value={s.condition_notes}
                label="Surface condition" multiline path={path} />
              <EditableField table="wall_surfaces" id={s.id} version={s.version}
                column="prep_notes" value={s.prep_notes} label="Preparation"
                multiline placeholder="No preparation notes yet" path={path} />
              <Attribution by={s.editor} at={s.updated_at} />
              <RemoveRow kind="surface" id={s.id} label={s.label} path={path} />
            </div>
          </RecordVersion>
        ))}

        {surfaces.length === 0 && !adding && (
          <p className="t-body-sm text-ink-muted">No surfaces recorded yet.</p>
        )}
      </div>
    </section>
  );
}

// Shared by both sections: one required field, then the record exists and
// everything else is filled in on the card.
export function AddCard({
  label, help, action, projectId, path, onDone, nextSequence,
}: {
  label: string;
  help: string;
  action: 'surface' | 'satellite';
  projectId: string;
  path: string;
  onDone: () => void;
  nextSequence?: number | null;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res =
        action === 'surface'
          ? await addWallSurface({ projectId, label: value, path })
          : await addSatellite({
              projectId,
              title: value,
              sequenceNo: nextSequence ?? null,
              path,
            });
      if (res.ok) {
        setValue('');
        onDone();
      } else setError(res.error);
    });
  }

  return (
    <form onSubmit={submit} className={`grid content-start gap-[var(--space-4)] ${CARD}`}>
      <Field id={`add-${action}`} label={label} required autoFocus help={help}
        value={value} onChange={(e) => setValue(e.target.value)} />
      {error && <p role="alert" className="t-caption text-state-danger">Error: {error}</p>}
      <div className="flex items-center gap-[var(--space-4)]">
        <Button type="submit" disabled={pending}>
          {pending ? 'Adding' : 'Add'}
        </Button>
        <button type="button" onClick={onDone}
          className="t-body-sm min-h-[44px] text-ink-secondary hover:text-ink-primary">
          Cancel
        </button>
      </div>
    </form>
  );
}

export function RemoveRow({
  kind, id, label, path,
}: {
  kind: 'surface' | 'satellite';
  id: string;
  label: string;
  path: string;
}) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div>
      <button
        onClick={() => start(async () => {
          const res =
            kind === 'surface'
              ? await removeWallSurface({ id, path })
              : await removeSatellite({ id, path });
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

export type Satellite = {
  id: string;
  version: number;
  sequence_no: number | null;
  title: string | null;
  campus_location: string | null;
  corresponds_to: string | null;
  clue_notes: string | null;
  updated_at: string | null;
  editor: Editor | null;
};

export function Satellites({
  satellites, projectId, path,
}: {
  satellites: Satellite[];
  projectId: string;
  path: string;
}) {
  const [adding, setAdding] = useState(false);

  // Carry on from the highest number rather than restart at one.
  const next =
    satellites.reduce((max, a) => Math.max(max, a.sequence_no ?? 0), 0) + 1;

  return (
    <section className="mt-[var(--space-10)]">
      <div className="flex flex-wrap items-center gap-x-[var(--space-5)] gap-y-[var(--space-3)]">
        <h2 className="t-heading-lg text-ink-primary">Satellite artworks</h2>
        {!adding && (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            Add artwork
          </Button>
        )}
        {satellites.length > 0 && (
          <p className="t-body-sm ml-auto text-ink-secondary">
            {satellites.length} around campus
          </p>
        )}
      </div>

      <div className="mt-[var(--space-5)] grid gap-[var(--space-5)] sm:grid-cols-2 xl:grid-cols-4">
        {adding && (
          <AddCard
            label="Title"
            help={`Will be number ${next}.`}
            action="satellite"
            projectId={projectId}
            path={path}
            nextSequence={next}
            onDone={() => setAdding(false)}
          />
        )}

        {satellites.map((a) => (
          <RecordVersion key={a.id} version={a.version}>
            <div className={`grid gap-[var(--space-4)] ${CARD}`}>
              <EditableField table="satellite_artworks" id={a.id} version={a.version}
                column="sequence_no" value={a.sequence_no} label="Number"
                cast="number" path={path} />
              <EditableField table="satellite_artworks" id={a.id} version={a.version}
                column="title" value={a.title} label="Title" placeholder="Untitled" path={path} />
              <EditableField table="satellite_artworks" id={a.id} version={a.version}
                column="campus_location" value={a.campus_location} label="Campus location" path={path} />
              <EditableField table="satellite_artworks" id={a.id} version={a.version}
                column="corresponds_to" value={a.corresponds_to}
                label="Matches in the main mural" placeholder="Not assigned" path={path} />
              <EditableField table="satellite_artworks" id={a.id} version={a.version}
                column="clue_notes" value={a.clue_notes} label="Clue notes" multiline path={path} />
              <Attribution by={a.editor} at={a.updated_at} />
              <RemoveRow kind="satellite" id={a.id} label={a.title ?? "this artwork"} path={path} />
            </div>
          </RecordVersion>
        ))}

        {satellites.length === 0 && !adding && (
          <p className="t-body-sm text-ink-muted">No satellite artworks yet.</p>
        )}
      </div>
    </section>
  );
}
