import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Contacts, type Contact } from '@/components/contacts';
import { EDITOR, one, SECTION } from '../_shared';

export default function ContactsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <JobContacts params={params} />
    </Suspense>
  );
}

async function JobContacts({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const path = `/projects/${slug}/contacts`;

  const { data: project } = await supabase
    .from('projects')
    .select('id, org_id')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) notFound();

  const { data: contacts, error } = await supabase
    .from('contacts')
    .select(`id, version, name, role, email, phone, notes, school_id, project_id, ${EDITOR}`)
    .eq('project_id', project.id)
    .order('created_at', { ascending: false });

  return (
    <section className={SECTION}>
      <h2 className="t-heading-lg text-ink-primary">Contacts</h2>
      <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
        The people on this job: the team, the site contact, suppliers.
        The client&rsquo;s own admin contacts live with the client record.
      </p>

      {error && (
        <p role="alert" className="t-body-sm mt-[var(--space-4)] text-state-danger">
          Contacts could not be loaded: {error.message}
        </p>
      )}

      <Contacts
        contacts={(contacts ?? []).map((c) => ({ ...c, editor: one(c.editor) })) as Contact[]}
        orgId={project.org_id}
        projectId={project.id}
        path={path}
      />
    </section>
  );
}
