-- Expense Tracker Database Schema
-- Run this in your Supabase SQL Editor

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================================
-- TABLES
-- ============================================================================

-- Users Table (extends Supabase Auth)
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.users is 'User profiles linked to Supabase Auth';

-- Expenses Table
create table if not exists public.expenses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  amount numeric(10,2) not null check (amount > 0),
  category text not null check (
    category in (
      'food',
      'transport',
      'entertainment',
      'utilities',
      'healthcare',
      'shopping',
      'education',
      'travel',
      'other'
    )
  ),
  description text not null,
  date date not null default current_date,
  payment_method text not null check (
    payment_method in (
      'cash',
      'credit_card',
      'debit_card',
      'upi',
      'bank_transfer',
      'other'
    )
  ),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.expenses is 'User expense records';

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Expenses indexes for better query performance
create index if not exists expenses_user_id_idx on public.expenses(user_id);
create index if not exists expenses_date_idx on public.expenses(date desc);
create index if not exists expenses_category_idx on public.expenses(category);
create index if not exists expenses_user_date_idx on public.expenses(user_id, date desc);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for users table
drop trigger if exists set_updated_at_users on public.users;
create trigger set_updated_at_users
  before update on public.users
  for each row
  execute function public.handle_updated_at();

-- Trigger for expenses table
drop trigger if exists set_updated_at_expenses on public.expenses;
create trigger set_updated_at_expenses
  before update on public.expenses
  for each row
  execute function public.handle_updated_at();

-- ============================================================================
-- FUNCTION TO HANDLE NEW USER CREATION
-- ============================================================================

-- Automatically create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create user profile on auth signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
alter table public.users enable row level security;
alter table public.expenses enable row level security;

-- ============================================================================
-- RLS POLICIES - USERS TABLE
-- ============================================================================

-- Users can view their own profile
drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile"
  on public.users
  for select
  using (auth.uid() = id);

-- Users can update their own profile
drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
  on public.users
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Users can insert their own profile (handled by trigger, but allowing for manual insert)
drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile"
  on public.users
  for insert
  with check (auth.uid() = id);

-- ============================================================================
-- RLS POLICIES - EXPENSES TABLE
-- ============================================================================

-- Users can view their own expenses
drop policy if exists "Users can view own expenses" on public.expenses;
create policy "Users can view own expenses"
  on public.expenses
  for select
  using (auth.uid() = user_id);

-- Users can insert their own expenses
drop policy if exists "Users can insert own expenses" on public.expenses;
create policy "Users can insert own expenses"
  on public.expenses
  for insert
  with check (auth.uid() = user_id);

-- Users can update their own expenses
drop policy if exists "Users can update own expenses" on public.expenses;
create policy "Users can update own expenses"
  on public.expenses
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete their own expenses
drop policy if exists "Users can delete own expenses" on public.expenses;
create policy "Users can delete own expenses"
  on public.expenses
  for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- HELPER VIEWS (OPTIONAL)
-- ============================================================================

-- View for expense statistics by category
create or replace view public.expense_stats_by_category as
select
  user_id,
  category,
  count(*) as expense_count,
  sum(amount) as total_amount,
  avg(amount) as avg_amount,
  min(amount) as min_amount,
  max(amount) as max_amount
from public.expenses
group by user_id, category;

-- View for monthly expense summary
create or replace view public.monthly_expense_summary as
select
  user_id,
  date_trunc('month', date) as month,
  count(*) as expense_count,
  sum(amount) as total_amount,
  avg(amount) as avg_amount
from public.expenses
group by user_id, date_trunc('month', date)
order by month desc;

-- Grant access to views
grant select on public.expense_stats_by_category to authenticated;
grant select on public.monthly_expense_summary to authenticated;

-- ============================================================================
-- GRANTS
-- ============================================================================

-- Grant usage on schema
grant usage on schema public to authenticated;

-- Grant table permissions
grant all on public.users to authenticated;
grant all on public.expenses to authenticated;

-- ============================================================================
-- SAMPLE DATA (OPTIONAL - COMMENT OUT IF NOT NEEDED)
-- ============================================================================

/*
-- Insert sample expense categories for reference
-- This is just for documentation, the categories are enforced by CHECK constraint

-- Available categories:
-- 'food', 'transport', 'entertainment', 'utilities', 'healthcare',
-- 'shopping', 'education', 'travel', 'other'

-- Available payment methods:
-- 'cash', 'credit_card', 'debit_card', 'upi', 'bank_transfer', 'other'
*/

-- ============================================================================
-- SETUP COMPLETE
-- ============================================================================

-- Verify tables were created
select
  schemaname,
  tablename,
  tableowner
from pg_tables
where schemaname = 'public'
  and tablename in ('users', 'expenses');

-- Verify RLS is enabled
select
  schemaname,
  tablename,
  rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('users', 'expenses');
