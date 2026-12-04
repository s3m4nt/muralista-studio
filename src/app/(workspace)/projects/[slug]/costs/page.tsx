import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { JobItems, type JobItem } from '@/components/job-items';
import { EDITOR, one, SECTION } from '../_shared';

export default function CostsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Costs params={params} />
    </Suspense>
  );
}

async function Costs({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const path = `/projects/${slug}/costs`;

  const { data: project } = await supabase
    .from('projects')
    .select('id, org_id')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) notFound();

  const { data: jobItems } = await supabase
    .from('job_items')
    .select(`id, version, kind, description, supplier, quantity, unit, unit_cost, line_total, rental_start, rental_end, is_cost_confirmed, is_ordered, notes, sort_order, ${EDITOR}`)
    .eq('project_id', project.id)
    .order('kind')
    .order('sort_order', { nullsFirst: false })
    .order('created_at');

  return (
    <section className={SECTION}>
      <h2 className="t-heading-lg text-ink-primary">Materials and equipment</h2>
      <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
        Everything this job consumes or hires. Costs read as estimates until
        confirmed with the supplier.
      </p>
      <JobItems
        items={(jobItems ?? []).map((i) => ({ ...i, editor: one(i.editor) })) as JobItem[]}
        orgId={project.org_id}
        projectId={project.id}
        path={path}
      />
    </section>
  );
}
