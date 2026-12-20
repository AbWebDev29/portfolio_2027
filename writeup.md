# Write-Up & Decisions

## Current State
Site and admin run locally against Supabase; sections render and CRUD/image upload work (user-confirmed). Perf and security passes applied. Not yet deployed. Next: new UI designs (see `UI.md` for researched upgrade options), DB completion, deployment.

## Architecture Decisions
- **2026-12-20 Decision:** Monorepo with `apps/site`, `apps/admin`, `packages/shared`, Vite + React + TS — *Why:* two independent deploys, shared types.
- **2026-12-20 Decision:** Supabase (Postgres + Auth + Storage) as backend, no custom server — *Why:* nothing to host, RLS enforces access, already in her stack; trade-off: vendor lock-in.
- **2026-12-20 Decision:** Admin is a separate app/URL, noindex, email+password login; authorization = row in `public.admins` checked by `public.is_admin()` in RLS — *Why:* a leaked anon key cannot write.
- **2026-12-20 Decision:** Admin forms are config-driven (`apps/admin/src/resources.ts`) — *Why:* new field/table needs config, not a new screen.
- **2026-12-20 Decision:** Site re-fetches content on tab refocus (30 s stale window), no Supabase Realtime — *Why:* admin edits show up without a manual reload at near-zero complexity; Realtime would need table publication setup.
- **2026-12-20 Decision:** New UI upgrades must be CSS-first, no new runtime deps, mobile/Slow-4G safe; shortlist and skip list live in `UI.md`.
- **Design source:** https://claude.ai/artifact/C3NKxUT2zu2iPPB7an76Fa (black theme, blue accents; Playfair Display, Manrope, JetBrains Mono).

## Data & Pipeline Contract
- **Input schema / shape:** tables `profile` (singleton id=1), `courses`, `skill_groups`, `timeline` (kind: education|experience|leadership), `projects`, `certifications`, `messages`; full DDL in `supabase/schema.sql`, TS mirror in `packages/shared/src/index.ts`
- **Target / output schema:** list tables carry `sort_order` + `published`; site shows `published = true` ordered by `sort_order`
- **Preprocessing / split rules:** n/a; admin trims strings and drops empty list lines on save
- **Artifact / model path:** images in Storage bucket `media` (public read, admin write)
- **API request/response contract:** anon SELECT on published rows and `profile`; anon INSERT on `messages` (length-checked); authenticated admin INSERT/UPDATE/DELETE everywhere; `messages` SELECT/DELETE admin only

## ML Experiments & Metrics
n/a (website project)

## Known Bugs & Gotchas
- Env var is `VITE_SUPABASE_PUBLISHABLE_KEY` (code also accepts `VITE_SUPABASE_ANON_KEY`); optional `VITE_SITE_URL` for the admin link.
- Admin image limit: client now checks the post-WebP size against the 5 MB `media` bucket cap (fixed 2026-12-20; verify locally with `npm run typecheck`).
- Claude's Linux sandbox cannot run `vite`/`tsc` here (node_modules holds macOS binaries, registry blocked); verify locally with `npm run typecheck` and `npm run build`.
- Marquee loops need at least ~2 screens of items to scroll; very short lists will sit still.
- Deps pinned to lockfile versions (2026-12-20); contact form has honeypot + DB throttle (20 msgs/hour global); `media` bucket limited to 5 MB images.
- Disable public signups in Supabase, or anyone can create an auth user (they still cannot write, since RLS needs an `admins` row).
- The 12th-standard entry from the old design had no data; add it in admin.
- Contact form posts to `messages`; no email notification yet.
