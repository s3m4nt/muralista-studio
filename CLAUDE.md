# MuralWorks

A private web app for four people to plan and run the Bradshaw Mountain Middle
School mural project, replacing a binder of PDFs with one source of truth,
built so it can extend to the other nine schools if the district approves.

"MuralWorks" is a working name only. It is unavailable as a business name and
will change. Keep branding in tokens, never hardcoded.

## Stack

Next.js 16.4.6 (App Router, `cacheComponents` and `partialPrefetching` on),
React 19.3, TypeScript, Tailwind v4, Supabase (Postgres + Auth + Storage),
deployed to Vercel. No ORM, no Redux, no separate backend.

`cacheComponents: true` means the old route-segment exports (`revalidate`,
`dynamic`) are gone. Use `'use cache'` and `cacheLife` instead.

Next 16 differs substantially from older versions. Read
`node_modules/next/dist/docs/` before writing framework code.

## Security model, read before touching data access

The security boundary is the database, not the React code.

1. **Never use a Supabase secret key (`sb_secret_...`) in app code.** It bypasses
   Row Level Security entirely and silently voids every policy. Both clients in
   `src/lib/supabase/` use the publishable key. If something seems to need the
   secret key, the answer is a policy, not a key.

2. **Every content table carries a `visibility` column**: `public`, `internal`,
   `restricted`. Policies are generated uniformly in `0002_rls.sql` from one
   loop, so every table gets the same four. Add a table, add it to that pattern.

3. **`restricted` is real.** It holds the district puzzle extraction key, which
   must never reach students or the public. `puzzle_keys` has no grant to `anon`
   at all. Do not add one. Do not surface restricted rows in exports, search,
   print views or anything server-rendered for an anonymous visitor.

4. **Auto-grant is off on this Supabase project.** A new table is invisible to
   the API until explicitly granted. That is intentional, fail-closed behaviour.
   If the app reports a missing relation, add the grant, don't change the setting.

5. **Attribution and optimistic locking run in a database trigger**
   (`app.touch_and_snapshot`). Do not reimplement either in application code.
   A stale update raises SQLSTATE 40001; surface that as "this record changed,
   reload" rather than retrying.

## Data rules that come from the client's own documents

- **Dates come in threes:** `target_date`, `actual_date`, `is_confirmed`. The
  team's filing rule is explicit: do not convert tentative dates into confirmed
  commitments. Never render a target as though it were settled.
- **Measurements are ranges with a verification flag.** The Bradshaw wall is
  36 to 40 ft by 9 to 10 ft, `is_field_verified = false`. Never render an
  estimate as a measurement.
- **A project has several wall surfaces.** Bradshaw has three: a main face and
  two angled returns.
- **A school identity is not a mural location.** Ten identities may occupy eight
  or nine sites, hence `project_schools` being many-to-many.
- **A school's puzzle answer is not derivable from its name.** The middle and
  high schools are disambiguated by hand.
- **Programs are not school-scoped.** Fundraising, the district mystery, the
  character collection and the documentary hang off the initiative.

## Naming standard, adopted 27 November 2026

- Until HUSD formally approves, external copy must read **"Proposed** Humboldt
  Unified School District Mural Initiative" and must not imply adoption or
  funding. The landing page derives this from `organizations.approval_status`.
  Keep it derived; never hardcode the word.
- Individual projects use the full school name plus "Mural Project".
- It is **Middle School**, not Junior High.
- Tagline in public use: "Experience the Art. Solve the Puzzles. Discover What
  Unites Us."

## Conventions

- Migrations are numbered SQL in `supabase/migrations/`, applied via the
  Supabase SQL editor. Never edit an applied migration; add a new one.
- `.env.local` is gitignored. `.env.example` documents the shape.
- Design tokens live in the `@theme` block in `src/app/globals.css`. Rebranding
  is an edit to that block.

## Known gaps, deliberately deferred

- No org-membership scoping in policies. Correct for one client; a second client
  needs a `memberships` table and two lines in `app.can_read` / `app.can_write`.
- No auth UI yet. No image pipeline yet (derive sizes at upload, not on request).
- `schools`, `organizations` and `initiatives` have audit columns but no
  `documents` rows yet; the 42 notebook PDFs are not uploaded.
