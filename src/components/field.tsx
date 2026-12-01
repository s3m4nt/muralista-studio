type Props = {
  id: string;
  label: string;
  help?: string;
  error?: string | null;
  photo?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>;

// Label above, always real, always visible. Placeholder is not a label.
export function Field({ id, label, help, error, photo = false, ...rest }: Props) {
  const describedBy = error ? `${id}-error` : help ? `${id}-help` : undefined;

  return (
    <div>
      <label
        htmlFor={id}
        className={`t-label block ${photo ? 'text-overlay-muted' : 'text-ink-secondary'}`}
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`t-body mt-[var(--space-2)] min-h-[44px] w-full rounded-[var(--radius-md)] border p-[var(--space-3)] ${
          photo
            ? 'border-overlay-hairline bg-brand-700 text-overlay-ink'
            : 'border-border-strong bg-surface-raised text-ink-primary'
        }`}
        {...rest}
      />
      {help && !error && (
        <p id={`${id}-help`} className="t-caption mt-[var(--space-2)] text-ink-muted">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="t-caption mt-[var(--space-2)] text-state-danger">
          Error: {error}
        </p>
      )}
    </div>
  );
}
