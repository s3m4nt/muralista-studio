// Plain module, no 'use client'. Every export of a client module becomes a
// client reference, so a server component calling one of these would throw
// at render rather than at build.

// US numbers get grouped; anything else is left exactly as typed, because
// guessing at an international format does more harm than leaving it alone.
export function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length === 11 && d.startsWith('1'))
    return `+1 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`;
  return raw;
}

export function telHref(raw: string): string {
  const d = raw.replace(/[^\d+]/g, '');
  return `tel:${d.startsWith('+') ? d : d.length === 10 ? `+1${d}` : d}`;
}
