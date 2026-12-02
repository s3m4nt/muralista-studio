import { describe, it, expect } from 'vitest';
import { EDITABLE, FORBIDDEN, FORBIDDEN_BY_TABLE } from './editable';
import type { EditableTable } from './editable';

// This is the only test here that guards something that can hurt you. Row
// Level Security protects rows; nothing protects columns except this list.
// If a future column is added to the wrong array, this fails loudly.
describe('the write allowlist', () => {
  const tables = Object.entries(EDITABLE) as [string, readonly string[]][];

  it('never exposes a column that would let someone escalate', () => {
    for (const [table, columns] of tables) {
      for (const forbidden of FORBIDDEN) {
        expect(
          columns,
          `${table} must not allow writing ${forbidden}`,
        ).not.toContain(forbidden);
      }
    }
  });

  it('never exposes a column forbidden for its own table', () => {
    for (const [table, columns] of tables) {
      for (const forbidden of FORBIDDEN_BY_TABLE[table as EditableTable] ?? []) {
        expect(
          columns,
          `${table} must not allow writing ${forbidden}`,
        ).not.toContain(forbidden);
      }
    }
  });

  it('lists no column twice', () => {
    for (const [table, columns] of tables) {
      expect(new Set(columns).size, `${table} has a duplicate column`).toBe(columns.length);
    }
  });

  it('has no empty table', () => {
    for (const [table, columns] of tables) {
      expect(columns.length, `${table} allows nothing`).toBeGreaterThan(0);
    }
  });

  it('keeps profiles out entirely', () => {
    // is_caretaker lives on profiles. Nothing on that table is editable
    // through the generic action, at any time, for any reason.
    expect(Object.keys(EDITABLE)).not.toContain('profiles');
  });

  it('keeps inquiries out entirely', () => {
    // The only table anonymous visitors can write to. It is never reachable
    // from the field editor.
    expect(Object.keys(EDITABLE)).not.toContain('inquiries');
  });
});
