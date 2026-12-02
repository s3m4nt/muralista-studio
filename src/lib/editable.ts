// The write allowlist. This is a security boundary, not a convenience.
//
// Row Level Security guards ROWS, not COLUMNS. Without this list a crafted
// request to the update action could set profiles.is_caretaker, flip a row's
// visibility from restricted to public, or move a record into another
// client's org. Every column absent from this list is unwritable through
// that route, by default, forever.
//
// Deliberately absent everywhere: visibility, is_caretaker, org_id, every id
// and foreign key, every audit column, and anything the database generates.
// Those change through considered controls, never by clicking a bit of text.
//
// It lives in its own file so a test can assert that invariant. See
// src/lib/editable.test.ts.

export const EDITABLE = {
  projects: [
    'name', 'description', 'location', 'site_phone', 'site_url', 'notes',
    'photo_path', 'photo_alt', 'photo_credit',
  ],
  wall_surfaces: [
    'label', 'surface_type', 'condition_notes', 'prep_notes',
    'width_low_ft', 'width_high_ft', 'height_low_ft', 'height_high_ft',
    'area_sq_ft', 'is_field_verified',
  ],
  satellite_artworks: [
    'title', 'campus_location', 'corresponds_to', 'clue_notes', 'sequence_no',
  ],
  status_updates: [
    'updated_on', 'recent_progress', 'next_actions',
    'pending_decisions', 'upcoming_milestones',
  ],
  decision_log: [
    'meeting_name', 'met_on', 'location', 'participants',
    'decision', 'status', 'next_step', 'due_target', 'due_actual', 'due_confirmed',
  ],
  programs: ['name', 'kind', 'description'],
  schools: ['name', 'directory_no'],
  puzzle_keys: ['puzzle_answer', 'wheel_position', 'extract_output'],
  contacts: ['name', 'role', 'email', 'phone', 'notes'],
  job_items: [
    'description', 'supplier', 'quantity', 'unit', 'unit_cost',
    'rental_start', 'rental_end', 'is_cost_confirmed', 'is_ordered',
    'notes', 'sort_order',
  ],
} as const;

export type EditableTable = keyof typeof EDITABLE;

// Columns that must never be writable through the generic update action, in
// ANY table. Identity, ownership, audit trail, access control, and anything
// the database generates. The test asserts this; the list is the spec.
export const FORBIDDEN = [
  'id',
  'org_id',
  'project_id',
  'school_id',
  'initiative_id',
  'visibility',
  'is_caretaker',
  'version',
  'created_at',
  'created_by',
  'updated_at',
  'updated_by',
  'slug',
  'line_total',
  'phase',
  'approval_status',
  'short_code',
  'letter_indexes',
] as const;

// Forbidden in one table but legitimate in another, so a single blanket list
// cannot express it. job_items.kind decides which group a line belongs to
// and what the totals mean, so changing it by clicking a label would move a
// gallon of primer into equipment rentals. programs.kind is just a
// description of the programme and is fine to edit.
export const FORBIDDEN_BY_TABLE: Partial<Record<EditableTable, readonly string[]>> = {
  job_items: ['kind'],
  puzzle_keys: ['school_id'],
};
