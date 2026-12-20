# Write-Up & Decisions

## Current State
Monorepo scaffolded (untested: no install or build run yet). Site renders all sections from Supabase; admin edits every table, uploads images and reads the contact inbox. Visuals are a plain starter, not yet the full artifact design.

## Architecture Decisions
- **2026-12-20 Decision:** Monorepo with `apps/site`, `apps/admin`, `packages/shared`, Vite + React + TS — *Why:* two independent deploys, shared types.
- **2026-12-20 Decision:** Supabase (Postgres + Auth + Storage) as backend, no custom server — *Why:* nothing to host, RLS enforces access, already in her stack; trade-off: vendor lock-in.
- **2026-12-20 Decision:** Admin is a separate app/URL, noindex, email+password login; authorization = row in `public.admins` checked by `public.is_admin()` in RLS — *Why:* a leaked anon key cannot write.
- **2026-12-20 Decision:** Admin forms are config-driven (`apps/admin/src/resources.ts`) — *Why:* new field/table needs config, not a new screen.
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
- Nothing has been built or run yet; first `npm run typecheck` may surface errors.
- Deps use `latest`; pin after the first working install.
- Disable public signups in Supabase, or anyone can create an auth user (they still cannot write, since RLS needs an `admins` row).
- The 12th-standard entry from the old design had no data; add it in admin.
- Contact form posts to `messages`; no email notification yet.
