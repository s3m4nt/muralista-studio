import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { ProjectCard } from '@/components/project-card';

export default function Dashboard() {
  return (
    <Suspense fallback={null}>
      <Projects />
    </Suspense>
  );
}

async function Projects() {
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from('projects')
    .select('id, slug, name, phase, location, photo_path, photo_alt, organizations(name, approval_status)')
    .order('phase');

  // Status comes from the client's approval state first, since nothing is a
  // commission until the district says so.
  function statusFor(phase: string, approval?: string) {
    if (phase === 'complete') return 'Installed' as const;
    if (approval === 'proposed') return 'In review' as const;
    if (phase === 'active' || phase === 'pilot') return 'Approved' as const;
    return 'Draft' as const;
  }

  return (
    <main className="px-[var(--gutter-page)] py-[var(--space-10)] max-[900px]:px-[var(--space-5)]">
      <h1 className="t-display-md text-ink-primary">Projects</h1>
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
              status={statusFor(p.phase, org?.approval_status)}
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
          No projects yet. Add one to get started.
        </p>
      )}
    </main>
  );
}
