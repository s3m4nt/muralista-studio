import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { InquiryRow, type Inquiry } from '@/components/inquiry-row';

export default function InquiriesPage() {
  return (
    <Suspense fallback={null}>
      <Inquiries />
    </Suspense>
  );
}

async function Inquiries() {
  const supabase = await createClient();

  const { data: inquiries, error } = await supabase
    .from('inquiries')
    .select('id, name, email, org, message, handled, handled_at, created_at')
    .order('handled')
    .order('created_at', { ascending: false });

  const rows = inquiries ?? [];
  const open = rows.filter((i) => !i.handled).length;

  return (
    <main className="px-[var(--gutter-page)] py-[var(--space-10)] max-[900px]:px-[var(--space-5)]">
      <h1 className="t-display-md text-ink-primary">Inquiries</h1>
      <p className="t-body mt-[var(--space-3)] max-w-[52ch] text-ink-secondary">
        Messages from the contact form on the public site.
        {open > 0 && ` ${open} still open.`}
      </p>

      {error && (
        <p role="alert" className="t-body-sm mt-[var(--space-5)] text-state-danger">
          Could not load inquiries: {error.message}
        </p>
      )}

      {rows.length === 0 && !error && (
        <p className="t-body mt-[var(--space-8)] text-ink-secondary">
          Nothing yet.
        </p>
      )}

      <div className="mt-[var(--space-8)] grid max-w-[720px] gap-[var(--space-5)]">
        {rows.map((i) => (
          <InquiryRow key={i.id} inquiry={i as Inquiry} />
        ))}
      </div>
    </main>
  );
}
