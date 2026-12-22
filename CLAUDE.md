# Project Rules

## Overview
- **Goal:** High-UI personal portfolio (Anvi Bansal): public site + private admin so content is edited in the browser, never in code
- **Stack:** ML: `n/a` | Backend: `Supabase (Postgres, Auth, Storage, RLS); no custom server` | Frontend: `React + TypeScript, Vite, npm workspaces` | DB/Infra: `Supabase Postgres; two static builds (host not chosen yet)`

## Repo Map
- `apps/site/` — public portfolio; reads published rows with the anon key
- `apps/admin/` — private editor (noindex); Supabase Auth login, config-driven CRUD in `src/resources.ts`
- `packages/shared/` — shared TS types; mirrors `supabase/schema.sql`
- `supabase/schema.sql` — tables, RLS policies, storage bucket `media`
- `supabase/seed.sql` — initial content from the approved design
- Design source: https://claude.ai/artifact/C3NKxUT2zu2iPPB7an76Fa

## Do Not Read Directly
- `node_modules/`, `dist/`, `.env*` (use `.env.example`), `package-lock.json`
- Extensions: `*.log`, `*.csv`, `*.pt`, `*.onnx` (none expected in this repo)

## Key Commands
- Train: `n/a`
- Eval: `n/a`
- Install: `npm install` (repo root)
- Site: `npm run dev:site` (port 5173)
- Admin: `npm run dev:admin` (port 5174)
- Build: `npm run build`
- Typecheck: `npm run typecheck`
- Test: `none configured yet`
- Lint/Format: `none configured yet`

## Hard Conventions
- Content lives in the DB; never hardcode projects, certs, skills or timeline entries in components.
- New content field = update `supabase/schema.sql`, `packages/shared/src/index.ts`, `apps/admin/src/resources.ts`, and the site component together.
- Use only the publishable (anon) key in the frontend; never ship `service_role`. Writes are enforced by RLS via `public.is_admin()`.
- Render DB text as plain text (no `dangerouslySetInnerHTML`); validate URLs with `safeUrl` before rendering links.
- Images: bucket `media` caps at 5 MB; admin converts uploads to WebP (max 1600 px) before upload.
- Secrets stay in root `.env` (git-ignored). Keep diffs minimal.
- If the monorepo grows, keep `apps/site/CLAUDE.md` and `apps/admin/CLAUDE.md` separate (app-specific rules there; shared rules here).
- UI additions follow `UI.md`: CSS-first, no new runtime deps, respect `prefers-reduced-motion`.
- Colours: use the theme variables at the top of `apps/site/src/styles.css` (define both dark and light); never hardcode hex in components or rules.

## Session Handoff
- Start sessions with `/continue`; save state and close with `/wrap-up`.
- State files: `CLAUDE.md` (rules), `tracker.md` (tasks), `writeup.md` (decisions & contracts), `snapshots/` (frozen logs).
