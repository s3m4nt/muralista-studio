import Link from 'next/link';
import { ArtField } from './art-field';

type Status = 'Draft' | 'In review' | 'Approved' | 'Installed' | 'Declined';

const STATUS: Record<Status, string> = {
  Draft: 'text-ink-muted',
  'In review': 'text-state-warning',
  Approved: 'text-state-success',
  Installed: 'text-brand-500',
  Declined: 'text-state-danger',
};

type Props = {
  href: string;
  title: string;
  status: Status;
  site: string | null;
  client: string | null;
  code: string | null;
  thumb?: { src: string; alt: string } | null;
  footer?: string | null;
};

export function ProjectCard({
  href, title, status, site, client, code, thumb, footer,
}: Props) {
  return (
    <article className="rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)] shadow-[var(--shadow-sm)] transition-colors hover:border-border-strong">
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb.src}
          alt={thumb.alt}
          className="aspect-[16/10] w-full rounded-[var(--radius-lg)] object-cover"
        />
      ) : (
        // Colour, not a picture. It must not read as a finished mural at a
        // glance, so the words say plainly that there is no photograph.
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-lg)]">
          <ArtField />
          <div className="absolute inset-0 flex items-end p-[var(--space-4)]">
            <span className="t-caption text-overlay-muted">
              {code ? `${code} \u00b7 no photograph yet` : 'No photograph yet'}
            </span>
          </div>
        </div>
      )}

      <div className="mt-[var(--space-4)] flex items-start justify-between gap-[var(--space-4)]">
        {/* The title is the link, not the whole card. */}
        <h3 className="t-heading-md">
          <Link href={href} className="text-ink-primary hover:underline">
            {title}
          </Link>
        </h3>
        <span className={`t-body-sm shrink-0 font-medium ${STATUS[status]}`}>
          {status}
        </span>
      </div>

      <p className="t-body-sm mt-[var(--space-1)] text-ink-muted">
        {[site, client].filter(Boolean).join(', ')}
      </p>

      {footer && (
        <p className="t-body-sm mt-[var(--space-4)] border-t border-border-subtle pt-[var(--space-3)] text-ink-secondary">
          {footer}
        </p>
      )}
    </article>
  );
}
