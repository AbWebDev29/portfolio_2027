# Tracker

## In Progress (Max 2)
- [ ] None

## To Do (Next 1–3)
- [ ] Frontend: apply comments left on the preview artifact (link in `writeup.md`); polish admin UI as needed
- [ ] Optional: pick upgrades from `UI.md` (start with #1 scroll reveals, #4 form feedback; CSS-only; #6 is covered by the chip nav)
- [ ] Complete the DB: add project live links/images and certificate links/images via admin (all empty; checked 2026-12-23: `skill_groups.logos`, 12th-standard entry and AWS are in); review tables/columns in `supabase/schema.sql` + `packages/shared/src/index.ts` + `apps/admin/src/resources.ts` together
- [ ] Deployment: choose host for site + admin, set env vars, put it in the same region as Supabase, set `VITE_SITE_URL`, check cache headers

## Deferred (do at deployment)
- [ ] Before going live: change admin password, disable public signups in Supabase, confirm backups/PITR, delete `_to_delete/`, re-run `supabase/schema.sql` (the live database has no contact form limit, no email check and no upload limits until then), turn on leaked-password protection, run `npm install && npm run typecheck && npm run build` (user: keep as-is until deployment)

## Blocked
- [ ] None

## Done (Recent — Keep Last 10 Only)
- [x] [2026-12-24] Security pass: tighter database permissions, contact form checks, plain error messages, 404 page, admin loading/retry states and phone layout
- [x] [2026-12-22] Full code review: fixed refetch bugs (projects, timeline, shelf) and a late logo search writing to the wrong group; removed unused orbit
- [x] [2026-12-22] Admin skill editor: add a skill, its logo is searched and saved automatically
- [x] [2026-12-22] Orbiting skill icons replaced by a scroll-driven 3D logo shelf; AWS added to seed
- [x] [2026-12-22] Skill summary redesigned: bento blocks that fly in from the corners on scroll
- [x] [2026-12-22] Timelines redesigned: centre band with month/year, alternating text and drawings, line-by-line scroll animation
- [x] [2026-12-22] Light/dark themes (linen and wine / sunset coral) with nav toggle and ink-spread transition
- [x] [2026-12-22] Skill strip replaced by orbiting coloured logos (preview comments)
- [x] [2026-12-22] Coursework chips scroll as a two-row marquee (preview comments)
- [x] [2026-12-22] Site UI: hero load-in sequence, kinetic role rows synced to the typed role, scroll-driven toast-style project deck, chip scroller nav; typecheck + build clean, browser-checked at 1440 and 390 px
