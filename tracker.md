# Tracker

## In Progress (Max 2)
- [ ] None

## To Do (Next 1–3)
- [ ] Frontend: apply comments left on the preview artifact (link in `writeup.md`); polish admin UI as needed
- [ ] Optional: pick upgrades from `UI.md` (start with #1 scroll reveals, #4 form feedback; CSS-only; #6 is covered by the chip nav)
- [ ] Complete the DB: add the 12th-standard entry and any missing content via admin; review tables/columns in `supabase/schema.sql` + `packages/shared/src/index.ts` + `apps/admin/src/resources.ts` together
- [ ] Deployment: choose host for site + admin, set env vars, put it in the same region as Supabase, set `VITE_SITE_URL`, check cache headers

## Deferred (do at deployment)
- [ ] Before going live: change admin password, disable public signups in Supabase, confirm backups/PITR, delete `_to_delete/`, re-run `supabase/schema.sql`, run `npm install && npm run typecheck && npm run build` (user: keep as-is until deployment)

## Blocked
- [ ] None

## Done (Recent — Keep Last 10 Only)
- [x] [2026-12-22] Light/dark themes (linen and wine / sunset coral) with nav toggle and ink-spread transition
- [x] [2026-12-22] Skill strip replaced by orbiting coloured logos (preview comments)
- [x] [2026-12-22] Coursework chips scroll as a two-row marquee (preview comments)
- [x] [2026-12-22] Site UI: hero load-in sequence, kinetic role rows synced to the typed role, scroll-driven toast-style project deck, chip scroller nav; typecheck + build clean, browser-checked at 1440 and 390 px
- [x] [2026-12-20] Wrote `UI.md` (8 ranked 2026 UI upgrades, refinements, skip list, sources)
- [x] [2026-12-20] Admin image check now enforces 5 MB after WebP compression (was 10 MB pre-check); not yet typechecked
- [x] [2026-12-20] Ran site + admin locally: sections render from Supabase, CRUD/upload work (user-confirmed)
- [x] [2026-12-20] Perf pass: skeleton + retry, shared fetch with refetch on tab focus, named columns, 10s timeout, WebP upload, optimistic reorder, inbox cap
- [x] [2026-12-20] Security pass (separate session): ErrorBoundary, contact honeypot + DB throttle, pinned deps, removed prefilled admin login, 5 MB media limit
- [x] [2026-12-20] Built full site (hero, marquees, skills, climber timelines, stacked project cards, polaroid certs, contact) and admin (login, overview, CRUD, reorder, duplicate, image upload, inbox); typecheck clean
- [x] [2026-12-20] Initialized 4-file session handoff setup
- [x] [2026-12-20] Approved Supabase + monorepo plan
