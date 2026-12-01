import Link from 'next/link';
import { BRAND } from '@/lib/brand';

const NAV = [
  { href: '/#work', label: 'Our work' },
  { href: '/#process', label: 'Process' },
  { href: '/#about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
];

const ACCOUNT = [{ href: '/login', label: 'Project sign in' }];

export function SiteFooter() {
  // Server-rendered: the real current year, no client script, no hydration
  // mismatch.
  const year = new Date().getFullYear();

  const heading = 't-caption text-ink-muted';
  // 29px rather than the system's 44px minimum. Set deliberately for the
  // footer sitemap, where 44px rows read as a column of air.
  const link =
    't-body-sm flex min-h-[29px] items-center text-ink-secondary hover:text-ink-primary';

  return (
    <footer className="border-t border-border-subtle px-[var(--gutter-page)] py-[var(--space-6)] max-[900px]:px-[var(--space-5)]">
      <div className="flex flex-wrap gap-x-[var(--space-10)] gap-y-[var(--space-5)]">
        <div className="mr-auto max-w-[28ch]">
          <p className="t-heading-sm font-bold text-ink-primary">{BRAND.name}.</p>
          <p className="t-body-sm mt-[var(--space-1)] text-ink-secondary">
            {BRAND.positioning}
          </p>
        </div>

        <nav aria-labelledby="footer-site">
          <h2 id="footer-site" className={heading}>
            Site
          </h2>
          <ul>
            {NAV.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className={link}>
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-account">
          <h2 id="footer-account" className={heading}>
            Account
          </h2>
          <ul>
            {ACCOUNT.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className={link}>
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={heading}>Contact</h2>
          <a href="mailto:bdy-dev@proton.me" className={link}>
            bdy-dev@proton.me
          </a>
        </div>
      </div>

      <p className="t-caption mt-[var(--space-5)] border-t border-border-subtle pt-[var(--space-4)] text-ink-muted">
        &copy; {year} {BRAND.name}. All rights reserved.
      </p>
    </footer>
  );
}
