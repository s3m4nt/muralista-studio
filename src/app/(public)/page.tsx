import Image from 'next/image';
import { BRAND } from '@/lib/brand';
import { Scrim } from '@/components/scrim';
import { Button } from '@/components/button';
import { SplitSection } from '@/components/split-section';
import { ContactForm } from '@/components/contact-form';
import { SiteFooter } from '@/components/site-footer';
import { BackToTop } from '@/components/back-to-top';
import {
  SketchIcon,
  BuildIcon,
  PaintIcon,
  CelebrateIcon,
} from '@/components/process-icons';

const SECTORS = ['Schools', 'Libraries', 'Parks', 'Civic Spaces'];

const PROCESS = [
  { step: 'Sketch it', Icon: SketchIcon, body: 'Site visit, measurements, and concepts developed with the school and the community.' },
  { step: 'Build it', Icon: BuildIcon, body: 'Design review, approvals, materials and a schedule everyone can work to.' },
  { step: 'Paint it', Icon: PaintIcon, body: 'Surface preparation and installation, documented as it happens.' },
  { step: 'Celebrate it', Icon: CelebrateIcon, body: 'A dedication, a record of the work, and a maintenance plan that outlasts us.' },
];

export default function Home() {
  return (
    <main>
      <section className="relative isolate flex min-h-[clamp(620px,86vh,900px)] flex-col">
        <Image
          src="/mural-hero-v2.webp"
          alt="A school building with a mural of oversized flowers painted across its brick wall: pink and orange zinnias, a red poppy and purple spires, running the full height of the facade."
          fill
          priority
          sizes="100vw"
          className="object-cover object-[38%_46%]"
        />
        <Scrim variant="edge" />

        <div className="relative mt-[2em] flex flex-1 flex-col justify-center px-[var(--gutter-page)] pt-[var(--space-12)] max-[900px]:mt-0 max-[900px]:justify-start max-[900px]:px-[var(--space-5)] max-[900px]:pt-[var(--space-12)]">
          <p className="t-eyebrow text-overlay-muted">Art &middot; Education &middot; Community</p>

          {/* Two sentences, two lines. Neither breaks mid-phrase, so the
              measure is not allowed to decide where the thought ends. */}
          <h1 className="t-display-xl mt-[var(--space-5)] text-balance text-[clamp(2.5rem,5.2vw,4rem)] text-overlay-ink">
            <span className="block">Transforming walls.</span>
            {/* Below 560px each sentence wraps to two lines, so the line
                break alone stops telling you where one ends and the next
                begins. The gap does that job instead. */}
            <span className="block max-[560px]:mt-[var(--space-4)]">Inspiring communities.</span>
          </h1>

          <p className="t-body-lg mt-[var(--space-6)] max-w-[580px] text-overlay-muted">
            {BRAND.name} brings people, ideas and resources together to create
            lasting works of art in our schools and communities.
          </p>

          <div className="mt-[var(--space-6)] flex flex-wrap gap-[var(--space-4)] max-[560px]:flex-col">
            <Button href="/#work" photo>
              See our work <span aria-hidden className="ml-[var(--space-2)]">&rarr;</span>
            </Button>
            <Button href="/#contact" variant="secondary" photo>
              Get in touch
            </Button>
          </div>

        </div>

        <div className="relative flex h-[clamp(160px,22vh,215px)] shrink-0 items-center justify-center px-[var(--gutter-page)] max-[900px]:h-auto max-[900px]:px-[var(--space-5)] max-[900px]:pb-[var(--space-8)] max-[900px]:pt-[var(--space-6)]">
          <ul className="mb-[5em] flex flex-nowrap items-center justify-center gap-x-[clamp(0.4rem,1.8vw,var(--space-8))] max-[900px]:mb-0">
            {SECTORS.map((sector, i) => (
              <li
                key={sector}
                className="t-heading-md flex items-center gap-x-[clamp(0.4rem,1.8vw,var(--space-8))] whitespace-nowrap text-[clamp(0.95rem,3vw,1.5rem)] text-overlay-ink"
              >
                {i > 0 && (
                  <span aria-hidden className="text-overlay-ink">
                    /
                  </span>
                )}
                {sector}
              </li>
            ))}
          </ul>
        </div>
      </section>


      <SplitSection
        id="about"
        divider={false}
        image={{
          src: '/mural-detail.webp',
          alt: 'A detail of the mural: an oversized pink zinnia, an orange poppy and a red peony painted across red brick, with purple spires between them.',
          width: 806,
          height: 768,
        }}
      >
        <h2 className="t-display-lg text-ink-primary">Our mission</h2>
        <p className="t-body-lg mt-[var(--space-6)] max-w-[52ch] text-ink-secondary">
          {BRAND.mission}
        </p>
        {/* A placeholder line, knowingly. One step up the scale so it reads
            as a close rather than a footnote. */}
        <p className="t-heading-md mt-[var(--space-6)] text-brand-500">
          {BRAND.tagline}
        </p>
      </SplitSection>

      <section id="process" className="border-t border-border-subtle px-[var(--gutter-page)] py-[var(--space-12)] max-[900px]:px-[var(--space-5)] max-[900px]:py-[var(--space-8)]">
        <h2 className="t-display-lg text-ink-primary">Process</h2>
        <ol className="mt-[var(--space-8)] grid gap-[var(--space-5)] sm:grid-cols-2 xl:grid-cols-4">
          {PROCESS.map((p) => (
            <li
              key={p.step}
              className="flex gap-[var(--space-5)] rounded-[var(--radius-lg)] border border-border-subtle bg-surface-raised p-[var(--space-5)]"
            >
              <span className="flex w-14 shrink-0 items-stretch text-brand-500">
                <p.Icon className="h-full w-full" />
              </span>
              <div>
                <h3 className="t-heading-lg text-ink-primary">{p.step}</h3>
                <p className="t-body-sm mt-[var(--space-3)] text-ink-secondary">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="work" className="border-t border-border-subtle px-[var(--gutter-page)] py-[var(--space-12)] max-[900px]:px-[var(--space-5)] max-[900px]:py-[var(--space-8)]">
        <h2 className="t-display-lg text-ink-primary">Our work</h2>

        <div className="mt-[var(--space-8)] grid items-start gap-[var(--space-8)] lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h3 className="t-heading-lg text-ink-primary">
              Bradshaw Mountain Middle School Mural Project
            </h3>
            <p className="t-body-sm mt-[var(--space-2)] text-ink-muted">
              Dewey, Arizona. Proposed HUSD Mural Initiative.
            </p>
            <p className="t-body mt-[var(--space-5)] max-w-[52ch] text-ink-secondary">
              An original campus wall and eight satellite artworks forming a
              school-wide discovery puzzle. The pilot for a proposed initiative
              across ten schools.
            </p>
          </div>

          <figure>
            <Image
              src="/wall-plan.webp"
              alt="Plan and elevation drawings of the Bradshaw Mountain wall: a main face roughly 38 feet wide by 10 feet high with two angled returns and walk-through openings at each end."
              width={1400}
              height={1812}
              sizes="(max-width: 1024px) 100vw, 52vw"
              className="rounded-[var(--radius-lg)] bg-surface-raised"
            />
            <figcaption className="t-caption mt-[var(--space-3)] italic text-ink-muted">
              Measurements are preliminary and not yet verified on site.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="contact" className="border-t border-border-subtle">
        <div className="grid lg:grid-cols-2">
          <div className="px-[var(--gutter-page)] py-[var(--space-12)] max-[900px]:px-[var(--space-5)] max-[900px]:py-[var(--space-8)]">
            <h2 className="t-display-lg text-ink-primary">Contact</h2>
            <p className="t-body-lg mt-[var(--space-5)] max-w-[44ch] text-ink-secondary">
              If you have a wall and a community that would use it, tell us
              about it. We work with schools, districts and civic groups from
              the first site visit through to the dedication.
            </p>
            <ContactForm />
          </div>

          {/* Full-bleed to the right page edge: the band ends in artwork
              rather than in margin. */}
          <div className="relative min-h-[320px] lg:min-h-full">
            <Image
              src="/mural-hero-v2.webp"
              alt="A school building with a mural of oversized flowers painted across its brick wall: pink and orange zinnias, a red poppy and purple spires, running the full height of the facade."
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-[38%_46%]"
            />
          </div>
        </div>
      </section>

      <SiteFooter />
      <BackToTop />
    </main>
  );
}
