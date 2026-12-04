import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { EditableField } from '@/components/editable-field';
import { formatPhone, telHref } from '@/lib/phone';
import { Attribution } from '@/components/attribution';
import { PhoneIcon } from '@/components/icons';
import { RecordVersion } from '@/components/record-version';
import { EDITOR, one, CARD, SECTION } from './_shared';

export default function OverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Overview params={params} />
    </Suspense>
  );
}

async function Overview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const path = `/projects/${slug}`;

  const { data: project } = await supabase
    .from('projects')
    .select(`id, org_id, version, name, location, site_phone, site_url, description, notes, photo_path, photo_alt, photo_credit, ${EDITOR}`)
    .eq('slug', slug)
    .maybeSingle();

  if (!project) notFound();

  // Job contacts only: the people on this job, the site contact, the
  // supplier you ring about the pressure washer. The client's own admin
  // contacts are not contacts for this job and are not pulled in here.
  const [{ data: allContacts, error: contactsError }, { data: keys }] =
    await Promise.all([
      supabase
        .from('contacts')
        .select('id, name, role, email, phone')
        .eq('project_id', project.id)
        .order('created_at', { ascending: false }),
      supabase.from('puzzle_keys').select('id'),
    ]);

  const contacts = allContacts ?? [];
  const reachable = contacts.filter((c) => c.phone || c.email);

  return (
    <>
      <div className={`${SECTION} grid items-start gap-[var(--space-8)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]`}>
        <RecordVersion version={project.version}>
          <div className={`grid gap-[var(--space-5)] ${CARD}`}>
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
              column="site_phone" value={project.site_phone} label="Site phone"
              link="tel" placeholder="Not set" path={path} />

            <EditableField table="projects" id={project.id} version={project.version}
              column="site_url" value={project.site_url} label="Website"
              link="url" placeholder="Not set" path={path} />
            <EditableField table="projects" id={project.id} version={project.version}
              column="description" value={project.description} label="Description" multiline path={path} />
            <EditableField table="projects" id={project.id} version={project.version}
              column="notes" value={project.notes} label="Notes" multiline
              placeholder="No notes yet" path={path} />

            {/* The numbers you actually dial, without changing tab. Anyone
                with neither a phone nor an email is left out, because a name
                on its own is not contact information. */}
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
                    ? 'No contacts on this job yet.'
                    : `${contacts.length} contact${contacts.length === 1 ? '' : 's'} on file, none with a phone or email yet.`}
                </p>
              )}

              {reachable.length > 0 && (
                <ul className="divide-y divide-border-subtle">
                  {reachable.map((c) => (
                    <li key={c.id} className="px-[var(--space-3)] py-[var(--space-3)]">
                      <p className="t-body text-ink-primary">{c.name}</p>
                      {c.role && <p className="t-caption text-ink-muted">{c.role}</p>}
                      {/* One per line. Side by side they read as a single
                          string and the tap targets sit too close together. */}
                      <div className="mt-[var(--space-1)] flex flex-col items-start">
                        {c.phone && (
                          <a href={telHref(c.phone)}
                            className="t-body-sm inline-flex items-center gap-[var(--space-2)] text-brand-500 hover:underline">
                            <PhoneIcon className="h-[13px] w-[13px] shrink-0" />
                            {formatPhone(c.phone)}
                          </a>
                        )}
                        {c.email && (
                          <a href={`mailto:${c.email}`}
                            className="t-body-sm text-brand-500 hover:underline">
                            {c.email}
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <Link href={`${path}/contacts`}
                className="t-body-sm flex min-h-[44px] items-center border-t border-border-subtle px-[var(--space-3)] text-ink-secondary hover:text-ink-primary">
                All contacts
              </Link>
            </div>

            <Attribution by={one(project.editor)} at={project.updated_at} />
          </div>
        </RecordVersion>

        {project.photo_path && (
          <figure>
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

      <section className={`mt-[var(--space-10)] max-w-[640px] ${CARD}`}>
        <h2 className="t-heading-sm text-ink-primary">Restricted material</h2>
        <p className="t-body-sm mt-[var(--space-2)] text-ink-secondary">
          {keys && keys.length > 0
            ? `${keys.length} district puzzle keys are visible to you as a caretaker. Never place these on a student worksheet or in public materials.`
            : 'District puzzle keys are withheld. Caretaker access is required.'}
        </p>
      </section>
    </>
  );
}
