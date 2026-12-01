import { AuthForm } from '@/components/auth-form';

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[27rem] flex-col justify-center px-[var(--space-5)]">
      <h1 className="t-display-md text-overlay-ink">Project sign in</h1>
      <p className="t-body mt-[var(--space-3)] text-overlay-muted">
        Private workspace, by invitation.
      </p>
      <div className="mt-[var(--space-6)]">
        <AuthForm />
      </div>
    </main>
  );
}
