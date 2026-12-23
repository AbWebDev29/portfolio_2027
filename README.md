# portfolio_2027

- `apps/site` — public portfolio (Vite + React + TS)
- `apps/admin` — private editor (Vite + React + TS, noindex, login required)
- `packages/shared` — shared TypeScript types
- `supabase/schema.sql` — tables, RLS, storage; `supabase/seed.sql` — current content

## Setup
1. Create a Supabase project. SQL editor: run `supabase/schema.sql`, then `supabase/seed.sql`.
2. Auth → Providers → Email: **disable "Allow new users to sign up"** (after creating yourself below).
3. Auth → Users → Add user (your email + password). Then run:
   `insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL';`
4. `cp .env.example .env` and fill the URL + publishable key.
5. `npm install`, then `npm run dev:site` (port 5173) and `npm run dev:admin` (port 5174).

`seed.sql` inserts fresh rows, so run it once only. After pulling schema changes, re-run `schema.sql` (safe to repeat).
# portfolio_2027
