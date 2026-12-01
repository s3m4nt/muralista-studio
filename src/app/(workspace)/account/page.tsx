import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { AccountForm } from '@/components/account-form';

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  return (
    <Suspense fallback={null}>
      <Account welcome={welcome === '1'} />
    </Suspense>
  );
}

async function Account({ welcome }: { welcome: boolean }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: me } = await supabase
    .from('profiles')
    .select('full_name, avatar_color')
    .eq('id', user!.id)
    .maybeSingle();

  return (
    <main className="px-[var(--gutter-page)] py-[var(--space-10)] max-[900px]:px-[var(--space-5)]">
      <h1 className="t-display-md text-ink-primary">Your account</h1>

      {welcome && (
        <p className="t-body mt-[var(--space-4)] max-w-[52ch] rounded-[var(--radius-md)] border border-border-subtle bg-surface-sunken p-[var(--space-4)] text-ink-secondary">
          Welcome. Set a password and your display name below, then you are
          set up. Your name and colour appear on everything you change.
        </p>
      )}
      <div className="mt-[var(--space-8)]">
        <AccountForm
          email={user!.email ?? ''}
          fullName={me?.full_name ?? ''}
          avatarColor={me?.avatar_color ?? null}
        />
      </div>
    </main>
  );
}
