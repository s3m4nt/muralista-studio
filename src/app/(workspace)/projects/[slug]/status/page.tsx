import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { EditableField } from '@/components/editable-field';
import { Attribution } from '@/components/attribution';
import { RecordVersion } from '@/components/record-version';
import { EDITOR, one, CARD, SECTION } from '../_shared';

export default function StatusPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Status params={params} />
    </Suspense>
  );
}

async function Status({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const path = `/projects/${slug}/status`;

  const { data: project } = await supabase
    .from('projects')
    .select('id')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) notFound();

  const { data: status } = await supabase
    .from('status_updates')
    .select(`id, version, updated_on, recent_progress, next_actions, pending_decisions, upcoming_milestones, ${EDITOR}`)
    .eq('project_id', project.id)
    .order('updated_on', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!status) {
    return (
      <p className={`${SECTION} t-body text-ink-secondary`}>
        No status update on this job yet.
      </p>
    );
  }

  return (
    <section className={SECTION}>
      <h2 className="t-heading-lg text-ink-primary">Status</h2>
      <RecordVersion version={status.version}>
        <div className={`mt-[var(--space-5)] grid max-w-[640px] gap-[var(--space-5)] ${CARD}`}>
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
      </RecordVersion>
    </section>
  );
}
