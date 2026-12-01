// Gradients built on brand-900, from the design system's Scrim component.
//
// "both" is the system default, safest on busy photography.
// "edge" keeps the far side of the photograph bright. Its job is to put a
// scrimmed region under the whole content column, including the buttons,
// because the outline button disappears on bright photography without one.
// Narrow viewports get a vertical wash instead of a diagonal, since the
// content spans the full width there and a side-weighted gradient misses it.
type Props = { variant?: 'both' | 'edge' };

export function Scrim({ variant = 'both' }: Props) {
  if (variant === 'both') {
    return (
      <>
        <div aria-hidden className="absolute inset-0" style={{ background:
          'linear-gradient(180deg, rgba(14,21,17,0.74) 0%, rgba(14,21,17,0.30) 34%, rgba(14,21,17,0.58) 68%, rgba(14,21,17,0.94) 100%)' }} />
        <div aria-hidden className="absolute inset-0" style={{ background:
          'linear-gradient(100deg, rgba(14,21,17,0.86) 0%, rgba(14,21,17,0.52) 42%, rgba(14,21,17,0.12) 72%, rgba(14,21,17,0) 100%)' }} />
      </>
    );
  }

  return (
    <>
      {/* Wide: diagonal, weighted to the text side. */}
      <div aria-hidden className="absolute inset-0 hidden md:block" style={{ background:
        'linear-gradient(100deg, rgba(14,21,17,0.92) 0%, rgba(14,21,17,0.78) 28%, rgba(14,21,17,0.34) 56%, rgba(14,21,17,0.04) 82%, rgba(14,21,17,0) 100%)' }} />

      {/* Narrow: vertical wash, because the content is full width. */}
      <div aria-hidden className="absolute inset-0 md:hidden" style={{ background:
        'linear-gradient(180deg, rgba(14,21,17,0.80) 0%, rgba(14,21,17,0.62) 30%, rgba(14,21,17,0.70) 62%, rgba(14,21,17,0.92) 100%)' }} />

      {/* Foot, for the rule and the two lines on it. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[34%]" style={{ background:
        'linear-gradient(180deg, rgba(14,21,17,0) 0%, rgba(14,21,17,0.62) 100%)' }} />

      {/* Head, so the wordmark and nav hold against trees and sky. */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[26%]" style={{ background:
        'linear-gradient(180deg, rgba(14,21,17,0.92) 0%, rgba(14,21,17,0.80) 26%, rgba(14,21,17,0.38) 58%, rgba(14,21,17,0) 100%)' }} />
    </>
  );
}
