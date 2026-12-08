# MuralWorks

A private web app for planning and running mural projects. It replaces a
binder of PDFs with one source of truth: wall measurements, surface
conditions, schedules, status and approvals, all editable in place and all
attributed to whoever changed them.

The first project is the Bradshaw Mountain Middle School Mural Project in
Dewey, Arizona, the pilot for a proposed Humboldt Unified School District
Mural Initiative across ten schools. The architecture treats HUSD as one
client among many, not as the shape of the app.

**MuralWorks is a working name.** It is unavailable as a business name and
will change. Every surface reads from `src/lib/brand.ts`, so renaming is one
edit.

---

## Stack

| | |
| --- | --- |
| Framework | Next.js 16.4.6, App Router, Turbopack |
| React | 19.3 |
| Language | TypeScript |
| Styling | Tailwind CSS v4, tokens generated from the design system |
| Database | PostgreSQL via Supabase, region us-west-1 |
| Auth | Supabase Auth, email and password, invitation only |
| Hosting | Vercel, <https://muralista.vercel.app> |

`cacheComponents` and `partialPrefetching` are on. Two consequences worth
knowing:

- The old route segment exports (`revalidate`, `dynamic`) are gone. Use
  `'use cache'` and `cacheLife`.
- Anything that reads request-time data, which includes every Supabase call
  because they read cookies, must sit inside a `<Suspense>` boundary.
- `createClient()` in `src/lib/supabase/server.ts` calls `connection()`
  first. supabase-js reads the clock to check token expiry, and Cache
  Components rejects a clock read in anything it might prerender, so this
  marks every caller as request-time in one place.

Next 16 differs substantially from older versions. Read
`node_modules/next/dist/docs/` before writing framework code.

---

## Running it

Requires Node 22 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the three values
npm run dev
```

`.env.local` needs:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
```

All three come from Supabase under Project Settings, API Keys. The
publishable key is designed to ship in the browser. The secret key is not.
It bypasses Row Level Security completely, carries no `NEXT_PUBLIC_` prefix
so Next cannot inline it into client code, and is read by exactly one
module, `src/lib/supabase/admin.ts`, for exactly one job: issuing
invitations. `scripts/invite-link.mjs` reads it from the same file for the
same job. Leave it out and everything works except sending an invite,
which fails with a message saying so.

---

## Database

Migrations live in `supabase/migrations/` and are applied by pasting them
into the Supabase SQL editor, in order. Never edit a migration that has been
applied; add a new one.

| Migration | What it does |
| --- | --- |
| `0001_init.sql` | Thirteen tables: organizations, initiatives, schools, projects, project_schools, wall_surfaces, satellite_artworks, programs, decision_log, status_updates, documents, record_snapshots, profiles |
| `0002_rls.sql` | Row Level Security, the `app` helper schema, the attribution and snapshot trigger, and all grants |
| `0003_puzzle_split_and_seed.sql` | Moves the restricted puzzle keys into their own table, then seeds the real Bradshaw data |
| `0004_profile_on_signup.sql` | Creates a profile row whenever an account is created |
| `0005_profile_names.sql` | Generated initials column and real display names |
| `0006_project_slugs.sql` | URL slugs for projects |
| `0007_notes_and_contacts.sql` | Notes on a project, and contacts as their own table rather than fields on a project |
| `0008_job_items.sql` | Materials and equipment rentals per job, in one table since both are a description, a supplier and a quantity at a unit cost |
| `0009_school_and_district_contacts.sql` | Public institutional contacts for the schools and the district. Tab 05 of the notebook was empty, so none of this came from it |
| `0010_fix_missing_org_id.sql` | Fixes `record "old" has no field "org_id"` when editing a wall surface or satellite artwork |
| `0011_project_photo.sql` | A photograph on the project: path, alt text and credit, because a path alone becomes a problem later |
| `0012_project_site_phone.sql` | The number for the site itself, which belongs to the location rather than to a person |
| `0013_project_status.sql` | One status chosen by a person, replacing a status derived from phase and approval state |
| `0014_river_walk_photo.sql` | Photograph for the Prescott River Walk job, keyed on slug rather than name |
| `0015_project_site_url.sql` | The site's own web address, beside its address and phone |
| `0016_inquiries.sql` | Messages from the public contact form, replacing a `mailto:` link that silently did nothing for anyone without a desktop mail client |
| `0017_service_role_profiles.sql` | Grants `service_role` select and update on `profiles`, so inviting someone as a caretaker works. Without it the promotion fails with `permission denied for table profiles` |

### Security model

**The security boundary is the database, not the React code.** Get this
wrong and nothing visibly breaks, which is why it is written down.

1. **Never use a Supabase secret key (`sb_secret_...`) in app code.** It
   bypasses Row Level Security entirely and silently voids every policy.
   The browser, server and middleware clients in `src/lib/supabase/` all
   use the publishable key, and almost nothing in the app sees anything
   else. There is one deliberate exception: `admin.ts`, which exists solely
   to issue invitations, because creating an auth user is not something a
   policy can express. It is guarded three ways, since one guard is not
   enough for a key like this: no `NEXT_PUBLIC_` prefix, a runtime check
   that throws if it is ever reached in a browser, and a caretaker check in
   the action that calls it. Anywhere else that appears to need the secret
   key, the answer is a policy, not a key.

2. **Every content table carries a `visibility` column**: `public`,
   `internal` or `restricted`. The four policies on each table are generated
   from one loop in `0002`, so coverage is provable rather than hopeful. Add
   a table, add it to that loop.

3. **`restricted` is real.** It holds the district puzzle extraction key,
   which must never reach students or the public. `puzzle_keys` has no grant
   to `anon` at all. Do not add one, and do not surface restricted rows in
   exports, search, print views or anything rendered for an anonymous
   visitor.

4. **Automatic API access is off on this Supabase project.** A new table is
   invisible to the API until explicitly granted. That is intentional,
   fail-closed behaviour. If the app reports a missing relation, add the
   grant; do not change the project setting.

5. **Attribution, snapshots and optimistic locking all run in one database
   trigger**, `app.touch_and_snapshot`. Do not reimplement any of them in
   application code. A stale update raises SQLSTATE 40001; surface that as
   "this record changed, reload" rather than retrying.

6. **Server actions that write carry an allowlist.** RLS protects rows, not
   columns, so `src/app/actions/records.ts` names every table and column
   that may be edited inline. `visibility`, `is_caretaker`, `org_id`, ids and
   audit columns are deliberately absent.

### Data rules from the client's own documents

- **Dates come in threes**: `target_date`, `actual_date`, `is_confirmed`.
  The team's filing rule is explicit that tentative dates must not become
  confirmed commitments. Never render a target as settled.
- **Measurements are ranges with a verification flag.** The Bradshaw wall is
  36 to 40 ft by 9 to 10 ft, not verified. Never render an estimate as a
  measurement.
- **A project has several wall surfaces.** Bradshaw has three: a main face
  and two angled returns.
- **A school identity is not a mural location.** Ten identities may occupy
  eight or nine sites, which is why `project_schools` is many to many.
- **A school's puzzle answer is not derivable from its name.**
- **Programs are not school-scoped.** Fundraising, the district mystery, the
  character collection and the documentary hang off the initiative.

---

## Accounts

Invitation only. There is no public signup, which is correct at four users
and should be revisited at forty.

A caretaker invites people from inside the app, at `/account`. Supabase
emails them a link, the link signs them in, and they set their own password
on arrival. **No password ever changes hands.** The invite form takes their
name and whether they are a caretaker; the name reaches their profile
through the trigger in `0004`.

An invited account has **no password until the person sets one**, so until
they do, the only way in is an emailed link. Password sign-in returns
`Invalid login credentials` for them, which is the same message Supabase
returns for an address that does not exist: the error cannot tell the two
apart, so do not read it as a wrong email. The invitation link lands on
`/account?welcome=1`, which asks for a password straight away; the
"email me a link" option on the login page does not, and goes to the
dashboard. So anyone whose invitation expired before they opened it comes
in by the second route and is never asked. Someone who signs in by link
and never sets a password keeps working only as long as that session
lives; sessions here are set to never expire, so it can be weeks before
they discover they have nothing to sign back in with.

The invite email goes out on Supabase's built-in mail service, which is
limited to **two emails per hour for the whole project** and is meant for
development. Custom SMTP removes the limit and is worth setting up before
anyone outside the team depends on it. Deliverability to Hotmail and Yahoo
is the real reason, not the rate limit.

To invite someone without sending email, which is the reliable route to
Hotmail and Yahoo addresses, run:

```bash
node --env-file=.env.local scripts/invite-link.mjs <email> "<Full Name>" [caretaker]
```

It creates the account the way the invite form does and prints a sign-in
link to send them yourself. The link is a live credential and expires, so
send it the same day and do not leave it in anything that persists. For an
address that already exists it issues a magic link instead. It needs
`SUPABASE_SECRET_KEY`, and the `caretaker` flag needs migration `0017`.

`is_caretaker` is never self-granted. It gates restricted content and the
ability to invite others. The invite form sets it; the first one has to be
set by hand, since there is nobody to do the inviting:

```sql
update public.profiles p set is_caretaker = true
from auth.users u where u.id = p.id and u.email = '...';
```

Supabase reports `Success. No rows returned` for that whether it matched a
row or not, so check it rather than trusting it:

```sql
select u.email, p.is_caretaker
from public.profiles p join auth.users u on u.id = p.id;
```

---

## Inquiries

The public site's contact form writes to the `inquiries` table through the
`submitInquiry` server action. A hidden honeypot field catches bots: a filled
one is accepted and discarded so the bot learns nothing.

Anonymous visitors can insert and nothing else. Any signed-in member can read
messages and tick one as replied to, which records who and when. Only a
caretaker can delete.

The Inquiries link in the header carries a count of messages not yet replied
to, and hides it at zero. The header counts in the browser, so it refreshes on
every route change, when the tab regains focus, and when a row is ticked. It
does not update by itself while a tab sits idle.

---

## Deploying

Vercel builds from `main` on every push. It clones the repo, runs
`npm ci` against `package-lock.json`, runs `npm run build`, and serves the
output. There is no server to provision: creating the project and deploying
it are the same action.

**Run `npm run build` locally before pushing anything that touches
rendering.** `cacheComponents` prerenders every route at build time, and a
route that reads request data outside a `<Suspense>` boundary fails the
build rather than degrading quietly. Vercel runs the same command, so a
local pass is a reliable predictor and a local failure saves a failed
deployment.

Three environment variables go on the Vercel project, and the two
`NEXT_PUBLIC_` ones must be present **before the first build**: Next inlines
their values into the browser bundle at build time, so adding them
afterwards changes nothing until something triggers a rebuild.

Supabase has to be told where the app lives, under Authentication, URL
Configuration:

- **Site URL**: the deployment's own URL. It is the fallback when no
  redirect is given or the given one is refused, and it fills `{{ .SiteURL }}`
  in the email templates.
- **Redirect URLs**: every origin the app is reached from, each with a `/**`
  suffix, plus `http://localhost:3000/**` for local work.

The suffix matters. Both auth routes build their redirect from the request's
own origin and point at a path, not the bare domain, so an entry without the
wildcard matches nothing the app actually sends. Supabase's wildcard rules
are the usual glob ones: a single `*` stops at a `/`, `**` crosses path
segments.

Skipping any of this is the usual cause of an invitation link landing on a
broken page.

Do not add Vercel's Supabase integration. It provisions a new Supabase
project and injects its own environment variables, which collide with the
ones above.

---

## Tests

```bash
npm test
```

Five files in `src/lib/`. The one that matters is `editable.test.ts`, which
asserts the write allowlist never exposes an identity, ownership, audit or
access control column. RLS guards rows; nothing guards columns except that
list, so that test is the guard.

Nothing signs in, creates a job, or proves RLS refuses a non-caretaker. That
needs Playwright, a seeded user and a throwaway Supabase project, and is
worth doing before the deployment is relied on.

---

## Structure

```
src/
  app/
    (public)/      splash, dark and photographic
    (auth)/        sign in, on the dark ground
    (workspace)/   projects, project records, inquiries, account. Light.
                   A job is five tabs: overview, status, wall, costs, contacts
    actions/       server actions, with the write allowlist
    auth/callback  code exchange, for magic links
    auth/confirm   token verification, for invitations and recovery
                   invitations land on /account?welcome=1; the login
                   page's own link does not
  components/      design system primitives and app components
  lib/
    brand.ts       name, tagline, mission. One edit to rebrand
    supabase/      browser, server, middleware and admin clients
    *.test.ts      unit tests, run with npm test
  proxy.ts         session refresh and route guarding
scripts/           invite-link.mjs, for inviting without email
supabase/migrations/
public/            photography and drawings
```

`proxy.ts` was called `middleware.ts` before Next 16 renamed the convention.

---

## Design

The visual system lives in a separate Design System artifact: tokens,
foundations and component specs including Scrim, Button, Field and
ProjectCard.

`src/app/globals.css` is **generated** from that system's `tokens.json`.
Do not hand-edit it. Change the design system and regenerate, so the two
cannot drift.

Two rules that get broken easily:

- **One `eyebrow` per page**, above a display heading. It is the only
  uppercase style and is never a section label further down.
- **Type over a photograph always needs the scrim.** The `edge` variant
  keeps the far side of the image bright, but the text column must still sit
  inside a scrimmed region or outline buttons disappear.

Known deviations from the system, carried in the app rather than silently
changed in the system:

- `brand-050` resolves to near-black in the dark theme, despite being
  described as "the ivory" and used as the primary button face on dark
  grounds. The Button component pins the ivory on photographic grounds.
- The hero headline overrides `display-xl`'s 76px with a smaller fluid size.
- Footer sitemap links are 29px rather than the system's 44px minimum.
- The `edge` scrim variant is not yet in the system's Scrim spec.

---

## Deferred, deliberately

- **No organization scoping in the policies.** Correct for one client. A
  second client needs a `memberships` table and two lines in `app.can_read`
  and `app.can_write`.
- **No image pipeline.** Derived sizes should be generated at upload rather
  than optimized on request, before any volume of photography arrives.
- **No photo release tracking.** Progress photographs at a school will
  include children.
- **No revision comparison UI.** Every change is snapshotted in
  `record_snapshots`; nothing reads it back yet.
- **No project code**, which the ProjectCard spec expects in `mono-sm`.
- **The 42 notebook PDFs are not uploaded**, and the `documents` table is
  empty.
- **Nothing is notified when an inquiry arrives.** The contact form's whole
  job is the insert; the message waits on the Inquiries tab, and the header
  count shows it the next time someone has the app open. A Supabase database webhook on insert is the version that needs no
  app code.
- **No custom SMTP.** Auth mail goes out on Supabase's built-in service,
  which is development-grade: two per hour, and a shared sender that Hotmail
  and Outlook are inclined to file as junk or drop outright.
