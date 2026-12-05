'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { BRAND } from '@/lib/brand';
import { Avatar } from './avatar';
import { LoginModal } from './login-modal';
import { MobileMenu } from './mobile-menu';
import { signOut } from '@/app/actions';

type Profile = {
  full_name: string | null;
  initials: string | null;
  avatar_color: string | null;
};

export function SiteHeader() {
  const [authState, setAuthState] = useState<{
    user: User | null;
    profile: Profile | null;
  }>({ user: null, profile: null });
  
  useEffect(() => {
    const getProfile = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = user
        ? await supabase
            .from('profiles') 
            .select('full_name, initials, avatar_color')
            .eq('id', user.id)
            .maybeSingle()
        : { data: null };
      setAuthState({ user, profile });
    };
    getProfile();
  }, []);
  
  const { user, profile: me } = authState;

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
          className="brand-lockup t-heading-sm font-bold text-ink-primary [[data-theme=dark]_&]:text-overlay-ink"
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

          <MobileMenu items={nav} />
        </div>
      </div>
    </header>
  );
}
