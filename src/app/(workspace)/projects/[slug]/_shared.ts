// Shared by the project layout and every tab under it.

export const EDITOR =
  'updated_at, editor:updated_by(full_name, initials, avatar_color)';

export type Editor = {
  full_name: string | null;
  initials: string | null;
  avatar_color: string | null;
};

// Supabase types an embedded one-to-one as an array in some shapes and an
// object in others. Normalise once rather than at every call site.
export const one = (e: unknown): Editor | null =>
  Array.isArray(e) ? ((e[0] as Editor) ?? null) : ((e as Editor) ?? null);

export const CARD =
  'rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)]';

export const SECTION = 'mt-[var(--space-8)]';
