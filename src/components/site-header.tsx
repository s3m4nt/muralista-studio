import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { BRAND } from '@/lib/brand';
import { Avatar } from './avatar';
import { LoginModal } from './login-modal';
import { signOut } from '@/app/actions';

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: me } = user
    ? await supabase
        .from('profiles')
        .select('full_name, initials, avatar_color')
        .eq('id', user.id)
        .maybeSingle()
    : { data: null };

  const nav = user
    ? [
        { href: '/dashboard', label: 'Projects' },
        { href: '/inquiries', label: 'Inquiries' },
        { href: '/account', label: 'Account' },
      ]
    : [
        { href: '/#work', label: 'Our work' },
        { href: '/#process', label: 'Process' },
        { href: '/#about', label: 'About' },
        { href: '/#contact', label: 'Contact' },
      ];

  // On the dark public ground the header sits on a photograph, so links use
  // the overlay tokens rather than ink-secondary, which is tuned for a flat
  // surface and goes soft over foliage.
  const link =
    't-label text-ink-secondary hover:text-ink-primary [[data-theme=dark]_&]:text-overlay-ink [[data-theme=dark]_&]:hover:text-white';

  return (
    <header className="relative z-20 border-b border-border-subtle [[data-theme=dark]_&]:absolute [[data-theme=dark]_&]:inset-x-0 [[data-theme=dark]_&]:top-0 [[data-theme=dark]_&]:border-[rgba(242,245,240,0.16)]">
      <div className="flex min-h-[72px] items-center gap-[var(--space-5)] px-[var(--gutter-page)] max-[900px]:px-[var(--space-5)]">
        <Link
          href="/"
          className="t-heading-sm font-bold text-ink-primary [[data-theme=dark]_&]:text-overlay-ink"
        >
          {BRAND.name}.
        </Link>

        {/* Who you are comes first, then where you can go. */}
        <div className="ml-auto flex items-center gap-[var(--space-6)]">
          {user && (
            <>
              <Avatar
                name={me?.full_name ?? null}
                initials={me?.initials ?? null}
                color={me?.avatar_color ?? null}
              />
              {/* A hairline rather than the | glyph: it sits on the optical
                  centre and keeps its weight, which a pipe character does
                  not across fonts and sizes. */}
              <span
                aria-hidden
                className="h-[18px] w-px shrink-0 bg-border-strong [[data-theme=dark]_&]:bg-[rgba(242,245,240,0.3)]"
              />
            </>
          )}

          <nav className="hidden gap-[var(--space-6)] md:flex">
            {nav.map((i) => (
              <Link key={i.href} href={i.href} className={link}>
                {i.label}
              </Link>
            ))}
          </nav>

          {user ? (
            <form action={signOut}>
              <button type="submit" className={`${link} min-h-[44px]`}>
                Sign out
              </button>
            </form>
          ) : (
            <LoginModal />
          )}

          {/* Narrow viewports: a disclosure rather than a hidden nav. Native
              details gives keyboard support and Escape without any script. */}
          <details className="relative md:hidden">
            <summary
              aria-label="Menu"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer list-none items-center justify-center text-ink-primary [[data-theme=dark]_&]:text-overlay-ink [&::-webkit-details-marker]:hidden"
            >
              <span aria-hidden className="text-xl leading-none">&#9776;</span>
            </summary>
            <nav className="absolute right-0 top-full z-30 mt-[var(--space-2)] min-w-[11rem] rounded-[var(--radius-md)] border border-border-subtle bg-surface-raised p-[var(--space-2)] shadow-[var(--shadow-md)]">
              {nav.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  className="t-label block min-h-[44px] rounded-[var(--radius-sm)] px-[var(--space-3)] py-[var(--space-3)] text-ink-primary hover:bg-surface-sunken"
                >
                  {i.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
