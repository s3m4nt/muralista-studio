import { describe, it, expect } from 'vitest';
import { STATUSES, STATUS, isStatus } from './status';

describe('project status', () => {
  it('describes every status it declares', () => {
    // A status with no entry would render an undefined label and crash the
    // dot className.
    for (const s of STATUSES) {
      expect(STATUS[s], `${s} has no presentation`).toBeDefined();
      expect(STATUS[s].label.length).toBeGreaterThan(0);
      expect(STATUS[s].dot).toMatch(/^bg-/);
    }
  });

  it('describes nothing it does not declare', () => {
    expect(Object.keys(STATUS).sort()).toEqual([...STATUSES].sort());
  });

  it('rejects anything not in the list', () => {
    // setProjectStatus trusts this before writing to the database.
    expect(isStatus('installed')).toBe(true);
    expect(isStatus('INSTALLED')).toBe(false);
    expect(isStatus('deleted')).toBe(false);
    expect(isStatus('')).toBe(false);
    expect(isStatus(null)).toBe(false);
    expect(isStatus(undefined)).toBe(false);
    expect(isStatus(7)).toBe(false);
  });
});
