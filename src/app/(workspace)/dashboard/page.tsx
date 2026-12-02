import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { ProjectCard } from '@/components/project-card';
import { NewProject, type Client } from '@/components/new-project';
import type { ProjectStatus } from '@/lib/status';

export default function Dashboard() {
  return (
    <Suspense fallback={null}>
      <Projects />
    </Suspense>
  );
}

async function Projects() {
  const supabase = await createClient();

  const [{ data: clients }, { data: projects }] = await Promise.all([
    supabase.from('organizations').select('id, name').order('name'),
    supabase
      .from('projects')
      .select('id, slug, name, status, location, photo_path, photo_alt, organizations(name)')
      .order('name'),
  ]);

  return (
    <main className="px-[var(--gutter-page)] py-[var(--space-10)] max-[900px]:px-[var(--space-5)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-4)]">
        <h1 className="t-display-md text-ink-primary">Projects</h1>
        <NewProject clients={(clients ?? []) as Client[]} />
      </div>
      <p className="t-body mt-[var(--space-3)] max-w-[52ch] text-ink-secondary">
        Every mural from proposal through install. Open one to work on its record.
      </p>

      <div className="mt-[var(--space-8)] grid gap-[var(--space-5)] sm:grid-cols-2 xl:grid-cols-3">
        {projects?.map((p) => {
          const org = Array.isArray(p.organizations) ? p.organizations[0] : p.organizations;
          return (
            <ProjectCard
              key={p.id}
              href={`/projects/${p.slug}`}
              title={p.name}
              status={p.status as ProjectStatus}
              site={p.location}
              client={org?.name ?? null}
              code={null}
              thumb={
                p.photo_path
                  ? { src: p.photo_path, alt: p.photo_alt ?? p.name }
                  : null
              }
              footer={null}
            />
          );
        })}
      </div>

      {projects?.length === 0 && (
        <p className="t-body mt-[var(--space-8)] text-ink-secondary">
          No projects yet. Use New project above to add the first one.
        </p>
      )}
    </main>
  );
}
