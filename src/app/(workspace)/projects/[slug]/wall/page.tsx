import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { EditableField } from '@/components/editable-field';
import { RecordVersion } from '@/components/record-version';
import {
  WallSurfaces, Satellites, type Surface, type Satellite,
} from '@/components/wall-surfaces';
import { EDITOR, one, CARD, SECTION } from '../_shared';

export default function WallPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Wall params={params} />
    </Suspense>
  );
}

async function Wall({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const path = `/projects/${slug}/wall`;

  const { data: project } = await supabase
    .from('projects')
    .select('id, version, photo_path, photo_alt, photo_credit')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) notFound();

  const [{ data: surfaces }, { data: satellites }] = await Promise.all([
    supabase.from('wall_surfaces')
      .select(`id, version, label, surface_type, width_low_ft, width_high_ft, height_low_ft, height_high_ft, area_sq_ft, is_field_verified, condition_notes, prep_notes, ${EDITOR}`)
      .eq('project_id', project.id).order('label'),
    supabase.from('satellite_artworks')
      .select(`id, version, sequence_no, title, campus_location, corresponds_to, clue_notes, ${EDITOR}`)
      .eq('project_id', project.id).order('sequence_no'),
  ]);

  return (
    <div className={SECTION}>
      <WallSurfaces
        surfaces={(surfaces ?? []).map((s) => ({ ...s, editor: one(s.editor) })) as Surface[]}
        projectId={project.id}
        path={path}
      />

      <Satellites
        satellites={(satellites ?? []).map((a) => ({ ...a, editor: one(a.editor) })) as Satellite[]}
        projectId={project.id}
        path={path}
      />

      <section className="mt-[var(--space-10)]">
        <h2 className="t-heading-lg text-ink-primary">Photograph</h2>
        <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
          Record where the picture came from, not just the picture.
        </p>
        <RecordVersion version={project.version}>
          <div className={`mt-[var(--space-5)] grid max-w-[640px] gap-[var(--space-5)] ${CARD}`}>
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
        </RecordVersion>
      </section>
    </div>
  );
}
