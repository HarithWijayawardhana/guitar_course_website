-- Fretpath database schema. Safe to run more than once: `npm run db:setup`.
-- Login is by username and password. Supabase Auth needs an email, so each account gets
-- a made-up address <username>@users.fretpath.invalid that is never mailed (see api/signup.js).

-- One row per account: the public username.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.-]{3,24}$'),
  created_at timestamptz not null default now()
);

-- One row per account: the whole progress object (same shape as src/lib/progress.js emptyState).
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb check (pg_column_size(state) < 2000000),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;

-- Signed-out visitors get nothing; signed-in users get only their own rows.
revoke all on public.profiles, public.progress from anon;
revoke all on public.profiles, public.progress from authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.progress to authenticated;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "read own progress" on public.progress;
create policy "read own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "insert own progress" on public.progress;
create policy "insert own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
