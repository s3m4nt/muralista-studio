'use client';

import { useRef } from 'react';
import { AuthForm } from './auth-form';

export function LoginModal() {
  const ref = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        onClick={() => ref.current?.showModal()}
        className="t-label inline-flex min-h-[44px] items-center rounded-[var(--radius-pill)] border border-border-strong px-[var(--space-5)] text-ink-primary hover:border-ink-primary"
      >
        Sign in <span aria-hidden className="ml-[var(--space-2)]">&rarr;</span>
      </button>

      <dialog
        ref={ref}
        data-theme="dark"
        aria-labelledby="signin-heading"
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
        className="w-[min(27rem,calc(100vw-2rem))] rounded-[var(--radius-lg)] bg-brand-900 p-[var(--space-6)] text-overlay-ink backdrop:bg-black/70"
      >
        <div className="flex items-start justify-between gap-[var(--space-4)]">
          <div>
            <h2 id="signin-heading" className="t-heading-md text-overlay-ink">
              Project sign in
            </h2>
            <p className="t-body-sm mt-[var(--space-1)] text-overlay-muted">
              Private workspace, by invitation.
            </p>
          </div>
          <button
            onClick={() => ref.current?.close()}
            aria-label="Close sign in"
            className="t-body min-h-[44px] px-[var(--space-2)] text-overlay-muted hover:text-overlay-ink"
          >
            &times;
          </button>
        </div>

        <div className="mt-[var(--space-5)]">
          <AuthForm onDone={() => ref.current?.close()} />
        </div>
      </dialog>
    </>
  );
}
