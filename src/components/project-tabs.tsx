'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { seg: '', label: 'Overview' },
  { seg: 'status', label: 'Status' },
  { seg: 'wall', label: 'Wall and artwork' },
  { seg: 'costs', label: 'Costs' },
  { seg: 'contacts', label: 'Contacts' },
];

export function ProjectTabs({ slug }: { slug: string }) {
  const pathname = usePathname();
  const base = `/projects/${slug}`;

  return (
    // Scrolls rather than wraps on a phone, so the tab row stays one line
    // and the job title below it does not move as you switch.
    <nav
      aria-label="Project sections"
      className="mt-[var(--space-5)] -mx-[var(--gutter-page)] overflow-x-auto border-b border-border-subtle px-[var(--gutter-page)] max-[900px]:-mx-[var(--space-5)] max-[900px]:px-[var(--space-5)]"
    >
      <ul className="flex min-w-max gap-[var(--space-6)]">
        {TABS.map((t) => {
          const href = t.seg ? `${base}/${t.seg}` : base;
          const active = t.seg
            ? pathname === href || pathname.startsWith(`${href}/`)
            : pathname === base;

          return (
            <li key={t.seg}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`t-label flex min-h-[44px] items-center border-b-2 transition-colors ${
                  active
                    ? 'border-brand-500 text-ink-primary'
                    : 'border-transparent text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
