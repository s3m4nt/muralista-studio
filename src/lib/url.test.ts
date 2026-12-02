import { describe, it, expect } from 'vitest';
import { formatUrl, httpHref } from './url';

describe('httpHref', () => {
  it('adds a scheme to a bare host', () => {
    // Without this the browser treats it as a relative path and the link
    // goes nowhere useful.
    expect(httpHref('ms.humboldtunified.com')).toBe('https://ms.humboldtunified.com');
  });

  it('leaves an existing scheme alone', () => {
    expect(httpHref('http://example.org')).toBe('http://example.org');
    expect(httpHref('https://example.org')).toBe('https://example.org');
  });

  it('trims surrounding whitespace', () => {
    expect(httpHref('  example.org  ')).toBe('https://example.org');
  });
});

describe('formatUrl', () => {
  it('drops the scheme, a leading www and a bare trailing slash', () => {
    expect(formatUrl('https://www.example.org/')).toBe('example.org');
  });

  it('keeps a real path', () => {
    expect(formatUrl('https://example.org/about')).toBe('example.org/about');
  });
});
