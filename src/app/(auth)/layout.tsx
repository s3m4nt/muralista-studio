export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div data-theme="dark" className="min-h-screen bg-surface-base text-ink-primary">
      {children}
    </div>
  );
}
