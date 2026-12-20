-- portfolio_2027 schema. Run once in the Supabase SQL editor.

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
create policy "admin reads own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- Singleton profile row (id = 1)
create table public.profile (
  id int primary key default 1 check (id = 1),
  name text not null default '',
  roles text[] not null default '{}',
  hero_blurb text not null default '',
  summary text not null default '',
  open_to_text text not null default '',
  email text not null default '',
  phone text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  website text not null default '',
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text not null default '',
  skills text[] not null default '{}',
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.timeline (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('education','experience','leadership')),
  date_label text not null default '',
  title text not null,
  org text not null default '',
  bullets text[] not null default '{}',
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date_label text not null default '',
  stack text[] not null default '{}',
  metric_value text not null default '',
  metric_label text not null default '',
  bullets text[] not null default '{}',
  live_url text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  description text not null default '',
  icon text not null default '',
  image_url text not null default '',
  credential_url text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  body text not null,
  created_at timestamptz not null default now()
);

-- RLS: list tables (public reads published rows; admin does everything)
do $$
declare t text;
begin
  foreach t in array array['courses','skill_groups','timeline','projects','certifications'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "read published or admin" on public.%I for select to anon, authenticated using (published or public.is_admin())', t);
    execute format('create policy "admin insert" on public.%I for insert to authenticated with check (public.is_admin())', t);
    execute format('create policy "admin update" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using (public.is_admin())', t);
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- profile
alter table public.profile enable row level security;
create policy "public read" on public.profile for select to anon, authenticated using (true);
create policy "admin insert" on public.profile for insert to authenticated with check (public.is_admin());
create policy "admin update" on public.profile for update to authenticated using (public.is_admin()) with check (public.is_admin());
create trigger touch before update on public.profile for each row execute function public.touch_updated_at();

-- messages: anyone can submit (length-checked); only admin reads/deletes
alter table public.messages enable row level security;
create policy "anyone can submit" on public.messages for insert to anon, authenticated
  with check (char_length(name) between 1 and 120
          and char_length(email) between 3 and 254
          and char_length(body) between 1 and 5000);
create policy "admin read" on public.messages for select to authenticated using (public.is_admin());
create policy "admin delete" on public.messages for delete to authenticated using (public.is_admin());

-- Storage: public-read bucket, admin-only writes
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
create policy "admin upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "admin update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
create policy "admin delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
