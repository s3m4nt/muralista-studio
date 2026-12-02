import Image from 'next/image';

type Props = {
  id?: string;
  image: { src: string; alt: string; width: number; height: number };
  /** Image on the left instead of the right. */
  reverse?: boolean;
  /** Hairline above the section. Off for the first one after the hero. */
  divider?: boolean;
  children: React.ReactNode;
};

// A 50/50 band: text one side, a photograph the other. Stacks on narrow
// viewports with the text first, because the words carry the meaning and
// the picture supports it.
export function SplitSection({
  id,
  image,
  reverse = false,
  divider = true,
  children,
}: Props) {
  return (
    <section
      id={id}
      className={`px-[var(--gutter-page)] py-[var(--space-12)] max-[900px]:px-[var(--space-5)] max-[900px]:py-[var(--space-8)] ${
        divider ? 'border-t border-border-subtle' : ''
      }`}
    >
      <div className="grid items-center gap-[var(--space-8)] lg:grid-cols-2 lg:gap-[var(--space-10)]">
        <div className={reverse ? 'lg:order-2' : ''}>{children}</div>

        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className={`w-full rounded-[var(--radius-lg)] ${reverse ? 'lg:order-1' : ''}`}
        />
      </div>
    </section>
  );
}
