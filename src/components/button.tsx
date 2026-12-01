import Link from 'next/link';

type Variant = 'primary' | 'secondary' | 'quiet';

const base =
  't-button inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] px-[var(--space-5)] py-[var(--space-4)] transition-colors';

const variants: Record<Variant, string> = {
  // The ivory, fixed. brand-050's dark-theme value resolves to near-black,
  // which turns the primary button into the darkest thing on a dark ground
  // instead of the brightest. Its light-theme value is this exact ivory, so
  // pinning it changes nothing on light surfaces.
  primary: 'bg-[#edf1ea] text-[#121a15] hover:opacity-90',
  secondary:
    'border border-border-strong text-ink-primary hover:border-ink-primary',
  quiet: 'px-0 text-ink-secondary hover:text-ink-primary',
};

// On a photograph the outline variant needs the overlay tokens, and must sit
// inside a scrimmed region or it disappears against bright artwork.
const onPhoto: Partial<Record<Variant, string>> = {
  secondary:
    'border-[rgba(242,245,240,0.45)] bg-[rgba(14,21,17,0.28)] text-overlay-ink backdrop-blur-[2px] hover:border-overlay-ink',
  quiet: 'text-overlay-muted hover:text-overlay-ink',
};

type Props = {
  variant?: Variant;
  photo?: boolean;
  href?: string;
  children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = 'primary',
  photo = false,
  href,
  children,
  className = '',
  ...rest
}: Props) {
  const cls = `${base} ${variants[variant]} ${photo ? (onPhoto[variant] ?? '') : ''} ${className}`;

  // `a` when it navigates, `button` when it acts.
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
