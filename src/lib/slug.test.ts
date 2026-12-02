import { describe, it, expect } from 'vitest';
import { slugify } from './slug';

describe('slugify', () => {
  it('makes a URL segment from a project name', () => {
    expect(slugify('Bradshaw Mountain Middle School Mural Project'))
      .toBe('bradshaw-mountain-middle-school-mural-project');
  });

  it('collapses punctuation rather than encoding it', () => {
    expect(slugify('St. Mary’s K-8  (Phase 2)')).toBe('st-mary-s-k-8-phase-2');
  });

  it('strips accents instead of dropping the letter', () => {
    expect(slugify('Peña Blanca')).toBe('pena-blanca');
  });

  it('never leaves a leading or trailing dash', () => {
    expect(slugify('  --Hello--  ')).toBe('hello');
  });

  it('returns empty for a name with nothing to slug, so the caller can refuse', () => {
    expect(slugify('———')).toBe('');
  });
});
