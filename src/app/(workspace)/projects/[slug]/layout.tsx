import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ProjectTabs } from '@/components/project-tabs';
import { StatusPicker } from '@/components/status-picker';
import type { ProjectStatus } from '@/lib/status';

// Back link, job name, phase and the tab row. These stay put as you move
// between tabs, so switching does not feel like leaving the job.
export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="px-[var(--gutter-page)] pb-[var(--space-10)] pt-[var(--space-5)] max-[900px]:px-[var(--space-5)]">
      <Link
        href="/dashboard"
        className="t-body-sm inline-flex min-h-[44px] items-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-border-strong px-[var(--space-4)] text-ink-primary transition-colors hover:border-ink-primary"
      >
        <span aria-hidden>&larr;</span> Back to projects
      </Link>

      {/* Reserves the heading's height so the tabs below do not jump. */}
      <Suspense
        fallback={<div className="mt-[var(--space-5)] min-h-[3rem]" aria-hidden />}
      >
        <HeadingRow params={params} />
      </Suspense>

      {/* Same, for the tab row: params is dynamic, so it cannot be read
          above the boundary without blocking the whole route. */}
      <Suspense
        fallback={
          <div
            className="mt-[var(--space-5)] min-h-[44px] border-b border-border-subtle"
            aria-hidden
          />
        }
      >
        <Tabs params={params} />
      </Suspense>

      {children}
    </main>
  );
}

async function HeadingRow({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Heading slug={slug} />;
}

async function Tabs({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectTabs slug={slug} />;
}

async function Heading({ slug }: { slug: string }) {
  const supabase = await createClient();
  const { data: project } = await supabase
    .from('projects')
    .select('id, name, status')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) notFound();

  return (
    <div className="mt-[var(--space-5)] flex flex-wrap items-baseline justify-between gap-[var(--space-4)]">
      <h1 className="t-display-md text-ink-primary">{project.name}</h1>
      <StatusPicker
        id={project.id}
        value={project.status as ProjectStatus}
        path={`/projects/${slug}`}
      />
    </div>
  );
}
