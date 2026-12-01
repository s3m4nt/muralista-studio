import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { EditableField } from '@/components/editable-field';
import { Attribution } from '@/components/attribution';
import { Contacts, type Contact } from '@/components/contacts';
import { JobItems, type JobItem } from '@/components/job-items';

const EDITOR = 'updated_at, editor:updated_by(full_name, initials, avatar_color)';

type Editor = { full_name: string | null; initials: string | null; avatar_color: string | null };
const one = (e: unknown): Editor | null =>
  Array.isArray(e) ? ((e[0] as Editor) ?? null) : ((e as Editor) ?? null);

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={null}>
      <Workspace slug={slug} />
    </Suspense>
  );
}

async function Workspace({ slug }: { slug: string }) {
  const supabase = await createClient();
  const path = `/projects/${slug}`;

  const { data: project } = await supabase
    .from('projects')
    .select(`id, org_id, version, name, phase, location, description, notes, photo_path, photo_alt, photo_credit, ${EDITOR}`)
    .eq('slug', slug)
    .maybeSingle();

  if (!project) notFound();

  const [{ data: surfaces }, { data: satellites }, { data: status }, { data: keys }] =
    await Promise.all([
      supabase.from('wall_surfaces')
        .select(`id, version, label, surface_type, width_low_ft, width_high_ft, height_low_ft, height_high_ft, area_sq_ft, is_field_verified, condition_notes, prep_notes, ${EDITOR}`)
        .eq('project_id', project.id).order('label'),
      supabase.from('satellite_artworks')
        .select(`id, version, sequence_no, title, campus_location, corresponds_to, clue_notes, ${EDITOR}`)
        .eq('project_id', project.id).order('sequence_no'),
      supabase.from('status_updates')
        .select(`id, version, updated_on, recent_progress, next_actions, pending_decisions, upcoming_milestones, ${EDITOR}`)
        .eq('project_id', project.id).order('updated_on', { ascending: false })
        .limit(1).maybeSingle(),
      supabase.from('puzzle_keys').select('id'),
    ]);

  const { data: jobItems } = await supabase
    .from('job_items')
    .select(`id, version, kind, description, supplier, quantity, unit, unit_cost, line_total, rental_start, rental_end, is_cost_confirmed, is_ordered, notes, sort_order, ${EDITOR}`)
    .eq('project_id', project.id)
    .order('kind')
    .order('sort_order', { nullsFirst: false })
    .order('created_at');

  // Scoping is done here rather than in a PostgREST .or() filter. There are
  // a handful of contacts per client, the whole set costs one simple query,
  // and a nested or(...in(...)) is a parsing edge case waiting to go quiet.
  const [{ data: links }, { data: allContacts, error: contactsError }] =
    await Promise.all([
      supabase.from('project_schools').select('school_id').eq('project_id', project.id),
      supabase
        .from('contacts')
        .select(`id, version, name, role, email, phone, notes, school_id, project_id, ${EDITOR}`)
        .eq('org_id', project.org_id)
        .order('name'),
    ]);

  const schoolIds = new Set((links ?? []).map((l) => l.school_id));

  // This project's own, every school it serves, and the client's own.
  const contacts = (allContacts ?? []).filter(
    (c) =>
      c.project_id === project.id ||
      (c.school_id && schoolIds.has(c.school_id)) ||
      (!c.project_id && !c.school_id),
  );

  const reachable = (contacts ?? []).filter((c) => c.phone || c.email);

  const card =
    'rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)]';

  return (
    <main className="px-[var(--gutter-page)] py-[var(--space-10)] max-[900px]:px-[var(--space-5)]">
      <Link
        href="/dashboard"
        className="t-body-sm inline-flex min-h-[44px] items-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-border-strong px-[var(--space-4)] text-ink-primary transition-colors hover:border-ink-primary"
      >
        <span aria-hidden>&larr;</span> Back to projects
      </Link>

      <div className="mt-[var(--space-5)] flex flex-wrap items-baseline justify-between gap-[var(--space-4)]">
        <h1 className="t-display-md text-ink-primary">{project.name}</h1>
        <span className="t-body-sm font-medium text-state-warning">{project.phase}</span>
      </div>

      <div className="mt-[var(--space-6)] grid items-start gap-[var(--space-8)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={`grid gap-[var(--space-5)] ${card}`}>
          <EditableField table="projects" id={project.id} version={project.version}
            column="name" value={project.name} label="Project name" path={path} />
          <div>
            <EditableField table="projects" id={project.id} version={project.version}
              column="location" value={project.location} label="Location" path={path} />
            {project.location && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(project.location)}`}
                target="_blank"
                rel="noreferrer noopener"
                className="t-body-sm mt-[var(--space-2)] inline-flex min-h-[44px] items-center text-brand-500 hover:underline"
              >
                Open in Google Maps
                <span aria-hidden className="ml-[var(--space-1)]">&#8599;</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
          <EditableField table="projects" id={project.id} version={project.version}
            column="description" value={project.description} label="Description" multiline path={path} />
          <EditableField table="projects" id={project.id} version={project.version}
            column="notes" value={project.notes} label="Notes" multiline
            placeholder="No notes yet" path={path} />
          {/* The numbers you actually dial, without scrolling. Anyone with
              neither a phone nor an email is left out, because a name on its
              own is not contact information. */}
          <div className="overflow-hidden rounded-[var(--radius-md)] border border-border-subtle">
            <p className="t-caption border-b border-border-subtle bg-surface-sunken px-[var(--space-3)] py-[var(--space-2)] text-ink-muted">
              Contact
            </p>

            {contactsError && (
              <p role="alert" className="t-body-sm px-[var(--space-3)] py-[var(--space-3)] text-state-danger">
                Contacts could not be loaded: {contactsError.message}
              </p>
            )}

            {!contactsError && reachable.length === 0 && (
              <p className="t-body-sm px-[var(--space-3)] py-[var(--space-3)] text-ink-muted">
                {contacts.length === 0
                  ? 'No contacts on this project yet.'
                  : `${contacts.length} contact${contacts.length === 1 ? '' : 's'} on file, none with a phone or email yet.`}
              </p>
            )}

            {reachable.length > 0 && (
              <ul className="divide-y divide-border-subtle">
                {reachable.map((c) => (
                  <li key={c.id} className="px-[var(--space-3)] py-[var(--space-3)]">
                    <p className="t-body text-ink-primary">{c.name}</p>
                    {c.role && <p className="t-caption text-ink-muted">{c.role}</p>}
                    <p className="mt-[var(--space-1)] flex flex-wrap gap-x-[var(--space-5)]">
                      {c.phone && (
                        <a href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                          className="t-body-sm text-brand-500 hover:underline">
                          {c.phone}
                        </a>
                      )}
                      {c.email && (
                        <a href={`mailto:${c.email}`}
                          className="t-body-sm text-brand-500 hover:underline">
                          {c.email}
                        </a>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <a href="#contacts"
              className="t-body-sm flex min-h-[44px] items-center border-t border-border-subtle px-[var(--space-3)] text-ink-secondary hover:text-ink-primary">
              All contacts
            </a>
          </div>

          <Attribution by={one(project.editor)} at={project.updated_at} />
        </div>

        {project.photo_path && (
          <figure className="lg:self-center">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-lg)] bg-surface-sunken">
              <Image
                src={project.photo_path}
                alt={project.photo_alt ?? ''}
                fill
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover"
                priority
              />
            </div>
            {project.photo_credit && (
              <figcaption className="t-caption mt-[var(--space-2)] italic text-ink-muted">
                {project.photo_credit}
              </figcaption>
            )}
          </figure>
        )}
      </div>

      <section className="mt-[var(--space-10)]">
        <h2 className="t-heading-lg text-ink-primary">Wall surfaces</h2>
        <div className="mt-[var(--space-5)] grid gap-[var(--space-5)] lg:grid-cols-2">
          {surfaces?.map((s) => (
            <div key={s.id} className={`grid gap-[var(--space-4)] ${card}`}>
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
              <Attribution by={one(s.editor)} at={s.updated_at} />
            </div>
          ))}
        </div>
      </section>

      {satellites && satellites.length > 0 && (
        <section className="mt-[var(--space-10)]">
          <h2 className="t-heading-lg text-ink-primary">Satellite artworks</h2>
          <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
            {satellites.length} accent pieces around campus, each matching a missing
            element in the main mural.
          </p>
          <div className="mt-[var(--space-5)] grid gap-[var(--space-5)] sm:grid-cols-2 xl:grid-cols-4">
            {satellites.map((a) => (
              <div key={a.id} className={`grid gap-[var(--space-4)] ${card}`}>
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
                <Attribution by={one(a.editor)} at={a.updated_at} />
              </div>
            ))}
          </div>
        </section>
      )}

      {status && (
        <section className="mt-[var(--space-10)]">
          <h2 className="t-heading-lg text-ink-primary">Status</h2>
          <div className={`mt-[var(--space-5)] grid max-w-[640px] gap-[var(--space-5)] ${card}`}>
            <EditableField table="status_updates" id={status.id} version={status.version}
              column="updated_on" value={status.updated_on} label="Update date"
              cast="date" path={path} />
            {([
              ['recent_progress', 'Recent progress', status.recent_progress],
              ['next_actions', 'Next actions', status.next_actions],
              ['pending_decisions', 'Pending decisions', status.pending_decisions],
              ['upcoming_milestones', 'Upcoming milestones', status.upcoming_milestones],
            ] as const).map(([col, label, val]) => (
              <EditableField key={col} table="status_updates" id={status.id}
                version={status.version} column={col} value={val}
                label={label} multiline path={path} />
            ))}
            <Attribution by={one(status.editor)} at={status.updated_at} />
          </div>
        </section>
      )}

      <section id="contacts" className="mt-[var(--space-10)] scroll-mt-[var(--space-8)]">
        <h2 className="t-heading-lg text-ink-primary">Contacts</h2>
        <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
          The project team, plus school and district contacts. District
          contacts appear on every project for that client.
        </p>
        <Contacts
          contacts={(contacts ?? []).map((c) => ({ ...c, editor: one(c.editor) })) as Contact[]}
          orgId={project.org_id}
          projectId={project.id}
          path={path}
        />
      </section>

      <section className="mt-[var(--space-10)]">
        <h2 className="t-heading-lg text-ink-primary">Photograph</h2>
        <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
          Where the picture came from matters as much as the picture. A photo
          with no recorded source is the one that causes trouble later.
        </p>
        <div className={`mt-[var(--space-5)] grid max-w-[640px] gap-[var(--space-5)] ${card}`}>
          <EditableField table="projects" id={project.id} version={project.version}
            column="photo_path" value={project.photo_path} label="Image path"
            placeholder="No photograph" path={path} />
          <EditableField table="projects" id={project.id} version={project.version}
            column="photo_alt" value={project.photo_alt} label="Alt text" multiline
            placeholder="Not set" path={path} />
          <EditableField table="projects" id={project.id} version={project.version}
            column="photo_credit" value={project.photo_credit} label="Source and credit"
            multiline placeholder="Not recorded" path={path} />
        </div>
      </section>

      <section className="mt-[var(--space-10)]">
        <h2 className="t-heading-lg text-ink-primary">Materials and equipment</h2>
        <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
          What the job consumes and what it hires. Costs are estimates until
          they are confirmed with the supplier, and the totals say which.
        </p>
        <JobItems
          items={(jobItems ?? []).map((i) => ({ ...i, editor: one(i.editor) })) as JobItem[]}
          orgId={project.org_id}
          projectId={project.id}
          path={path}
        />
      </section>

      <section className={`mt-[var(--space-10)] max-w-[640px] ${card}`}>
        <h2 className="t-heading-sm text-ink-primary">Restricted material</h2>
        <p className="t-body-sm mt-[var(--space-2)] text-ink-secondary">
          {keys && keys.length > 0
            ? `${keys.length} district puzzle keys are visible to you as a caretaker. Never place these on a student worksheet or in public materials.`
            : 'District puzzle keys are withheld. Caretaker access is required.'}
        </p>
      </section>
    </main>
  );
}
