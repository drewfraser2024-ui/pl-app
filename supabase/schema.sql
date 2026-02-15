-- Supabase Schema for P&L App
-- Run this in Supabase SQL Editor to set up your tables

-- Enable Row Level Security on all tables

-- ============================================
-- TABLE: profiles (extends Supabase auth.users)
-- ============================================
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text,
  display_name text,
  company_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================
-- TABLE: saved_sessions (P&L snapshots)
-- ============================================
create table if not exists public.saved_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  file_names text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.saved_sessions enable row level security;

create policy "Users can view own sessions"
  on public.saved_sessions for select
  using (auth.uid() = user_id);

create policy "Users can create own sessions"
  on public.saved_sessions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own sessions"
  on public.saved_sessions for update
  using (auth.uid() = user_id);

create policy "Users can delete own sessions"
  on public.saved_sessions for delete
  using (auth.uid() = user_id);

-- ============================================
-- TABLE: transactions
-- ============================================
create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references public.saved_sessions(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  transaction_index integer not null,
  date text,
  description text not null,
  amount decimal(12,2) not null,
  type text not null check (type in ('income', 'expense')),
  category text not null,
  original_category text,
  file_name text,
  created_at timestamptz default now()
);

alter table public.transactions enable row level security;

create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Users can create own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own transactions"
  on public.transactions for update
  using (auth.uid() = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- Index for fast lookups
create index if not exists idx_transactions_session on public.transactions(session_id);
create index if not exists idx_transactions_user on public.transactions(user_id);
create index if not exists idx_saved_sessions_user on public.saved_sessions(user_id);
