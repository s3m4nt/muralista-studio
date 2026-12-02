// Plain module, no 'use client', so server components can call these too.

// People type "ms.humboldtunified.com", not "https://ms.humboldtunified.com".
// A link without a scheme is treated as relative and goes nowhere useful.
export function httpHref(raw: string): string {
  const v = raw.trim();
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

// Show the address, not the plumbing. The scheme, a leading www and a bare
// trailing slash carry no information for the person reading it.
export function formatUrl(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}
