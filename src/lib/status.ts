// Plain module: the status vocabulary, its wording and its dot colour, in one
// place so the picker, the card and anything later cannot drift apart.

export const STATUSES = [
  'lead',
  'proposed',
  'approved',
  'scheduled',
  'in_progress',
  'installed',
  'on_hold',
  'declined',
] as const;

export type ProjectStatus = (typeof STATUSES)[number];

export const STATUS: Record<ProjectStatus, { label: string; dot: string; hint: string }> = {
  lead:        { label: 'Lead',        dot: 'bg-ink-muted',      hint: 'An enquiry. Nothing agreed.' },
  proposed:    { label: 'Proposed',    dot: 'bg-state-warning',  hint: 'Submitted, awaiting a decision.' },
  approved:    { label: 'Approved',    dot: 'bg-state-success',  hint: 'Commissioned.' },
  scheduled:   { label: 'Scheduled',   dot: 'bg-art-violet',     hint: 'Dates on the calendar.' },
  in_progress: { label: 'In progress', dot: 'bg-art-coral',      hint: 'On the wall.' },
  installed:   { label: 'Installed',   dot: 'bg-brand-500',      hint: 'Finished and dedicated.' },
  on_hold:     { label: 'On hold',     dot: 'bg-art-amber',      hint: 'Paused, not dead.' },
  declined:    { label: 'Declined',    dot: 'bg-state-danger',   hint: 'Dead.' },
};

export function isStatus(v: unknown): v is ProjectStatus {
  return typeof v === 'string' && (STATUSES as readonly string[]).includes(v);
}
