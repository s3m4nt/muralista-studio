// Plain components, no hooks and no 'use client', so a server component can
// render them directly and a client component can import them too.

export function PhoneIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      focusable="false"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5.6 2.5H3.4a1.1 1.1 0 0 0-1.1 1.2c.3 4.9 4.1 8.7 9 9a1.1 1.1 0 0 0 1.2-1.1v-2.2a1.1 1.1 0 0 0-.9-1.1l-1.8-.4a1.1 1.1 0 0 0-1.1.4l-.5.6a8.4 8.4 0 0 1-3.2-3.2l.6-.5a1.1 1.1 0 0 0 .4-1.1l-.4-1.8a1.1 1.1 0 0 0-1-.8Z" />
    </svg>
  );
}
