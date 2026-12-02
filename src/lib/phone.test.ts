import { describe, it, expect } from 'vitest';
import { formatPhone, telHref } from './phone';

describe('formatPhone', () => {
  it('groups a ten digit US number', () => {
    expect(formatPhone('6025555555')).toBe('(602) 555-5555');
  });

  it('groups eleven digits beginning with a country code', () => {
    expect(formatPhone('19285551234')).toBe('+1 (928) 555-1234');
  });

  it('keeps grouping when it is already formatted', () => {
    expect(formatPhone('(602) 555-5555')).toBe('(602) 555-5555');
  });

  it('leaves anything it does not recognise exactly as typed', () => {
    // Mangling an international number into a US shape is worse than
    // printing it unchanged.
    expect(formatPhone('+44 20 7946 0958')).toBe('+44 20 7946 0958');
    expect(formatPhone('ext 204')).toBe('ext 204');
  });
});

describe('telHref', () => {
  it('adds the country code so a mobile dials correctly', () => {
    expect(telHref('(602) 555-5555')).toBe('tel:+16025555555');
  });

  it('leaves an explicit international number alone', () => {
    expect(telHref('+442079460958')).toBe('tel:+442079460958');
  });

  it('strips punctuation', () => {
    expect(telHref('602.555.5555')).toBe('tel:+16025555555');
  });
});
