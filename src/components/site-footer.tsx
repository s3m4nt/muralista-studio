import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { BRAND } from '@/lib/brand';

const NAV = [
  { href: '/#work', label: 'Our work' },
  { href: '/#process', label: 'Process' },
  { href: '/#about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
];

const ACCOUNT = [{ href: '/login', label: 'Project sign in' }];

// The year is the one thing on this page that changes by itself, and
// cacheComponents refuses to prerender an unstable value. Caching it for a
// day keeps the whole footer static, costs one re-render a day, and is at
// most a few hours wrong on New Year's Eve. The alternatives are worse: a
// client component means the year is missing from the HTML, and making the
// footer dynamic drops static rendering for every public page.
async function CopyrightYear() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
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
        &copy; <CopyrightYear /> {BRAND.name}. All rights reserved.
      </p>
    </footer>
  );
}
