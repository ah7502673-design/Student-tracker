-- Run this once in the Supabase SQL editor (Project → SQL Editor → New query)
-- AFTER you have run `npx prisma migrate dev` at least once (so the `users`
-- table referenced below already exists).
--
-- Purpose: whenever someone signs up via Supabase Auth (email/password or
-- Google OAuth), automatically create a matching row in our app-level
-- `public.users` table (managed by Prisma) using the same id.

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, name, currency, created_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name'),
    'USD',
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

-- Keep public.users.email in sync if it ever changes in auth.users.
create or replace function public.handle_auth_user_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.users set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;

create trigger on_auth_user_updated
  after update of email on auth.users
  for each row execute procedure public.handle_auth_user_updated();

-- ─────────────────────────────────────────────────────────────
-- Row Level Security (defense in depth). The Next.js app talks to
-- Postgres through Prisma using a privileged connection string and
-- enforces `userId` scoping in application code, so RLS is not strictly
-- required for the web app — but enabling it protects the data if the
-- anon/service keys are ever used directly from a client (e.g. a future
-- mobile app calling Supabase directly instead of your API).
-- ─────────────────────────────────────────────────────────────
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

drop policy if exists "Users can view own row" on public.users;
create policy "Users can view own row" on public.users
  for select using (auth.uid() = id);

drop policy if exists "Users can update own row" on public.users;
create policy "Users can update own row" on public.users
  for update using (auth.uid() = id);

drop policy if exists "Users manage own categories" on public.categories;
create policy "Users manage own categories" on public.categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own transactions" on public.transactions;
create policy "Users manage own transactions" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own budgets" on public.budgets;
create policy "Users manage own budgets" on public.budgets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
