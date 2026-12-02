'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Field } from './field';
import { Button } from './button';

export function AuthForm({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [mode, setMode] = useState<'password' | 'link'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createClient();

    if (mode === 'password') {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setBusy(false);
      if (error) return setError(error.message);
      onDone?.();
      router.push('/dashboard');
      router.refresh();
      return;
    }

    // shouldCreateUser defaults to TRUE, which quietly turns "email me a
    // link" into open registration: any address at all gets an account.
    // This app is invitation only, so a link is only ever sent to someone
    // who already has one.
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setBusy(false);
    if (error) {
      setError(
        /signups not allowed|not found|invalid/i.test(error.message)
          ? 'No account for that address. Ask Brian to send you an invitation.'
          : error.message,
      );
    } else setSent(true);
  }

  if (sent) {
    return (
      <p className="t-body text-overlay-ink">
        Check {email} for a sign-in link.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-[var(--space-4)]">
      <Field
        id="email" label="Email" type="email" required autoComplete="email" autoFocus photo
        value={email} onChange={(e) => setEmail(e.target.value)}
      />

      {mode === 'password' && (
        <Field
          id="password" label="Password" type="password" required
          autoComplete="current-password" photo error={error}
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
      )}

      {error && mode === 'link' && (
        <p className="t-caption text-state-danger">Error: {error}</p>
      )}

      <Button type="submit" disabled={busy} className="mt-[var(--space-2)] w-full">
        {busy ? 'Signing in' : mode === 'password' ? 'Sign in' : 'Email me a link'}
      </Button>

      <button
        type="button"
        onClick={() => { setMode(mode === 'password' ? 'link' : 'password'); setError(null); }}
        className="t-body-sm min-h-[44px] text-overlay-muted underline underline-offset-4 hover:text-overlay-ink"
      >
        {mode === 'password' ? 'Email me a sign-in link instead' : 'Use a password instead'}
      </button>
    </form>
  );
}
