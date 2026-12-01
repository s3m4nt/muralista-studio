import { Suspense } from 'react';
import { SiteHeader } from '@/components/site-header';

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div data-theme="dark" className="min-h-screen bg-surface-base text-ink-primary">
      <Suspense fallback={<div className="h-[72px]" />}>
        <SiteHeader />
      </Suspense>
      {children}
    </div>
  );
}
