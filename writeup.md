# Write-Up & Decisions

## Current State
Site and admin run locally against Supabase; sections render and CRUD/image upload work (user-confirmed). Perf and security passes applied. Not yet deployed. New hero, project deck and chip nav added 2026-12-22. Next: preview comments, DB completion, deployment.

## Architecture Decisions
- **2026-12-20 Decision:** Monorepo with `apps/site`, `apps/admin`, `packages/shared`, Vite + React + TS — *Why:* two independent deploys, shared types.
- **2026-12-20 Decision:** Supabase (Postgres + Auth + Storage) as backend, no custom server — *Why:* nothing to host, RLS enforces access, already in her stack; trade-off: vendor lock-in.
- **2026-12-20 Decision:** Admin is a separate app/URL, noindex, email+password login; authorization = row in `public.admins` checked by `public.is_admin()` in RLS — *Why:* a leaked anon key cannot write.
- **2026-12-20 Decision:** Admin forms are config-driven (`apps/admin/src/resources.ts`) — *Why:* new field/table needs config, not a new screen.
- **2026-12-20 Decision:** Site re-fetches content on tab refocus (30 s stale window), no Supabase Realtime — *Why:* admin edits show up without a manual reload at near-zero complexity; Realtime would need table publication setup.
- **2026-12-20 Decision:** New UI upgrades must be CSS-first, no new runtime deps, mobile/Slow-4G safe; shortlist and skip list live in `UI.md`.
- **2026-12-22 Decision:** Hero roles run as CSS marquee rows (`KineticRoles.tsx`); `useTyper` returns `{ text, index }` and `index` lights the matching row — *Why:* one timer drives both, and roles still come from `profile.roles`.
- **2026-12-22 Decision:** Projects are a toast-style deck (`Projects.tsx`) pinned while page scroll steps through it (arrows, swipe, arrow keys scroll to a step; "Show all" expands to a list) — *Why:* preview comment asked for scroll-driven advance. *Trade-off:* the section adds 0.6 screen of scroll per project; short screens hide the monitor graphic.
- **2026-12-22 Decision:** Nav is a chip scroller (`ChipNav.tsx`) that centres the active section; edge arrows appear only when chips overflow (mostly phones).
- **2026-12-22 Decision:** Certifications stay as the polaroid marquee — *Why:* a 3D depth carousel was tried and rejected in preview comments.
- **2026-12-22 Decision:** Skill marquee rows became orbiting logos (later replaced by the shelf); coloured logo files in `assets/logos/` (Devicon, three from Simple Icons), matched to DB skill names in `lib/skillIcons.ts` — *Gotcha:* a skill with no logo entry (e.g. non-tool skills) is not in the orbit, only in the Skills section.
- **2026-12-22 Decision:** Two themes chosen from preview artifacts: dark = sunset coral (default), light = linen and wine. All colours are variables at the top of `styles.css`, switched by `data-mode` on `<html>` (remembered in localStorage); the switch is an ink-spread mask from the toggle, using the View Transitions API (instant where unsupported or reduced motion).
- **2026-12-22 Decision:** Education, experience and leadership use a centre band with start month/year (parsed from `date_label`; write it like "May – Aug 2025"), alternating text and drawings (`Timeline.tsx`, drawings are per section, not per entry); replaces the climber line. Text replays line by line on scroll.
- **2026-12-22 Decision:** Skill summary is a bento grid (`Skills.tsx`), all groups visible, blocks assembling from the corners; replaces the master-detail tabs. Line icons are matched by words in the group name, else the group emoji. The six-block pattern repeats; other counts may leave gaps in the grid.
- **2026-12-22 Decision:** Skills strip under the hero is `Shelf.tsx` (rows of logo tiles receding in depth, scroll brings the next row forward), 7 per row, 4 under 860 px; only skills with a logo in `lib/skillIcons.ts` appear. Replaced the orbiting icons. AWS is in `seed.sql` and the live database.
- **2026-12-22 Decision:** Admin skill editor searches the Iconify API (logos, devicon, simple-icons) and saves the chosen SVG as a data URI in `skill_groups.logos`; auto-picks only on a name match, otherwise the user chooses. An existing database needs `alter table public.skill_groups add column if not exists logos jsonb not null default '{}';` before saving skill groups.
- **2026-12-24 Decision:** `schema.sql` now revokes the table privileges anon/authenticated never use, on top of RLS, and the message throttle sets `created_at` itself — *Why:* a sender could backdate rows and never hit the 20/hour cap. A new public write needs an explicit `grant`.
- **2026-12-24 Decision:** `apps/site/404.html` is a second Vite entry (built to `dist/404.html`) — *Gotcha:* do not add a catch-all rewrite to `index.html` on the host, or it never shows.
- **2026-12-24 Decision:** Failed calls show plain text (admin: `lib/errors.ts`); the original error goes to the console.
- **Preview artifact (for comments):** https://claude.ai/artifact/HENcSntm77UWzH7VVsrvhd — uses `supabase/seed.sql` content, not the live DB; its contact form does not send. Rebuild files: project files `preview/`.
- **Design source:** https://claude.ai/artifact/C3NKxUT2zu2iPPB7an76Fa (black theme, blue accents; Playfair Display, Manrope, JetBrains Mono).

## Data & Pipeline Contract
- **Input schema / shape:** `skill_groups.logos` is `{ skill: svg data URI }`; tables `profile` (singleton id=1), `courses`, `skill_groups`, `timeline` (kind: education|experience|leadership), `projects`, `certifications`, `messages`; full DDL in `supabase/schema.sql`, TS mirror in `packages/shared/src/index.ts`
- **Target / output schema:** list tables carry `sort_order` + `published`; site shows `published = true` ordered by `sort_order`
- **Preprocessing / split rules:** n/a; admin trims strings and drops empty list lines on save
- **Artifact / model path:** images in Storage bucket `media` (public read, admin write)
- **API request/response contract:** anon SELECT on published rows and `profile`; anon INSERT on `messages` (length-checked); authenticated admin INSERT/UPDATE/DELETE everywhere; `messages` SELECT/DELETE admin only

## ML Experiments & Metrics
n/a (website project)

## Known Bugs & Gotchas
- The 20/hour message cap is global, so a flood blocks everyone for up to an hour; the form then points to email. Add a CAPTCHA if that happens.
- Security headers (CSP, frame-ancestors, HSTS) depend on the host; set them at deployment.
- Env var is `VITE_SUPABASE_PUBLISHABLE_KEY` (code also accepts `VITE_SUPABASE_ANON_KEY`); optional `VITE_SITE_URL` for the admin link.
- Admin image limit: client now checks the post-WebP size against the 5 MB `media` bucket cap (fixed 2026-12-20; verify locally with `npm run typecheck`).
- Claude's Linux sandbox cannot run `vite`/`tsc` here (node_modules holds macOS binaries, registry blocked); verify locally with `npm run typecheck` and `npm run build`.
- Marquee loops need at least ~2 screens of items to scroll; very short lists will sit still.
- Deps pinned to lockfile versions (2026-12-20); contact form has honeypot + DB throttle (20 msgs/hour global); `media` bucket limited to 5 MB images.
- Disable public signups in Supabase, or anyone can create an auth user (they still cannot write, since RLS needs an `admins` row).
- Live DB checked 2026-12-23: it predates the last part of `schema.sql`, so the message throttle, email format check, reduced privileges and `media` 5 MB/image-type limits are not active until `schema.sql` is re-run (planned at deployment). Live content is ahead of `seed.sql`; do not re-seed.
- Contact form posts to `messages`; no email notification yet.
