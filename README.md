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
| Hosting | Not yet deployed. Vercel when it is |

`cacheComponents` and `partialPrefetching` are on. Two consequences worth
knowing:

- The old route segment exports (`revalidate`, `dynamic`) are gone. Use
  `'use cache'` and `cacheLife`.
- Anything that reads request-time data, which includes every Supabase call
  because they read cookies, must sit inside a `<Suspense>` boundary.

Next 16 differs substantially from older versions. Read
`node_modules/next/dist/docs/` before writing framework code.

---

## Running it

Requires Node 22 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the two values
npm run dev
```

`.env.local` needs:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Both come from Supabase under Project Settings, API Keys. The publishable
key is designed to ship in the browser. The secret key is not, and is never
needed by this app.

---

## Database

Migrations live in `supabase/migrations/` and are applied by pasting them
into the Supabase SQL editor, in order. Never edit a migration that has been
applied; add a new one.

| Migration | What it does |
| --- | --- |
| `0001_init.sql` | Twelve tables: organizations, initiatives, schools, projects, project_schools, wall_surfaces, satellite_artworks, programs, decision_log, status_updates, documents, record_snapshots, profiles |
| `0002_rls.sql` | Row Level Security, the `app` helper schema, the attribution and snapshot trigger, and all grants |
| `0003_puzzle_split_and_seed.sql` | Moves the restricted puzzle keys into their own table, then seeds the real Bradshaw data |
| `0004_profile_on_signup.sql` | Creates a profile row whenever an account is created |
| `0005_profile_names.sql` | Generated initials column and real display names |
| `0006_project_slugs.sql` | URL slugs for projects |

### Security model

**The security boundary is the database, not the React code.** Get this
wrong and nothing visibly breaks, which is why it is written down.

1. **Never use a Supabase secret key (`sb_secret_...`) in app code.** It
   bypasses Row Level Security entirely and silently voids every policy.
   Both clients in `src/lib/supabase/` use the publishable key. If something
   appears to need the secret key, the answer is a policy, not a key.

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

Invitation only. There is no public signup and no self-service password
reset, which is correct at four users and should be revisited at forty.

To add someone:

1. Supabase, Authentication, Users, Add user. Their email, a temporary
   password, with Auto Confirm User ticked.
2. Give them the temporary password directly.
3. They sign in and set their own password and display name at `/account`.

`is_caretaker` is never self-granted. It gates restricted content and is set
by hand:

```sql
update profiles set is_caretaker = true
where id = (select id from auth.users where email = '...');
```

---

## Structure

```
src/
  app/
    (public)/      splash, dark and photographic
    (auth)/        sign in, on the dark ground
    (workspace)/   projects, project records, account. Light.
    actions/       server actions, with the write allowlist
    auth/callback  magic link and invite exchange
  components/      design system primitives and app components
  lib/
    brand.ts       name, tagline, mission. One edit to rebrand
    supabase/      browser and server clients
  proxy.ts         session refresh and route guarding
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
