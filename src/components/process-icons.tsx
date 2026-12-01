// Original line icons for the four process steps. 24px grid, 1.5 stroke,
// round caps, currentColor so they take whatever token the parent sets.
// Decorative: the step name carries the meaning, so each is aria-hidden.
// No fixed size: the caller decides with a class, so an icon can stretch to
// the height of whatever it sits beside.
type IconProps = { className?: string };

const base = {
  viewBox: '0 0 24 24',
  preserveAspectRatio: 'xMidYMid meet',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function SketchIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3.5 20.5l1.3-4.4L15.5 5.4a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L8 19.2l-4.5 1.3Z" />
      <path d="M14.4 6.5l3.1 3.1" />
      <path d="M4.8 16.1l3.2 3.1" />
    </svg>
  );
}

export function BuildIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M7 3v18M17 3v18" />
      <path d="M7 8h10M7 13h10M7 18h10" />
    </svg>
  );
}

export function PaintIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="4" width="12" height="5" rx="1.2" />
      <path d="M15 6.5h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-6a1.5 1.5 0 0 0-1.5 1.5V14" />
      <rect x="10" y="14" width="3" height="6.5" rx="1.2" />
    </svg>
  );
}

export function CelebrateIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M2.5 5.2c6 3.6 13 3.6 19 0" />
      <path d="M5 6.6 6.9 10.8 9.1 7.5" />
      <path d="M10.4 7.6 12 11.9 13.9 7.6" />
      <path d="M15.3 7.2 17 11.1 19.1 6.3" />
      <path d="M12 15v5.5M8.5 17.2l1.6 1.6M15.5 17.2l-1.6 1.6" />
    </svg>
  );
}
