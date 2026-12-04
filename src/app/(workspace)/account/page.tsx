import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { AccountForm } from '@/components/account-form';
import { InviteForm } from '@/components/invite-form';
import { Avatar } from '@/components/avatar';

export default function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Account searchParams={searchParams} />
    </Suspense>
  );
}

async function Account({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const welcome = (await searchParams).welcome === '1';
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: me } = await supabase
    .from('profiles')
    .select('full_name, avatar_color, is_caretaker')
    .eq('id', user!.id)
    .maybeSingle();

  // Everyone signed in can see who else is here; that is what the profiles
  // policy already allows. Only a caretaker gets the invite form.
  const { data: team } = await supabase
    .from('profiles')
    .select('id, full_name, initials, avatar_color, is_caretaker')
    .order('full_name');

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

      <section className="mt-[var(--space-10)] max-w-[640px]">
        <h2 className="t-heading-lg text-ink-primary">People</h2>
        <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
          Everyone with an account. A contact on a job is not an account;
          these are the people who can sign in.
        </p>

        <ul className="mt-[var(--space-5)] grid gap-[var(--space-4)] rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)]">
          {team?.map((p) => (
            <li key={p.id} className="flex items-center gap-[var(--space-3)]">
              <Avatar
                name={p.full_name}
                initials={p.initials}
                color={p.avatar_color}
              />
              {p.is_caretaker && (
                <span className="t-caption ml-auto text-ink-muted">Caretaker</span>
              )}
            </li>
          ))}
        </ul>

        {me?.is_caretaker && (
          <div className="mt-[var(--space-5)]">
            <InviteForm />
          </div>
        )}
      </section>
    </main>
  );
}
