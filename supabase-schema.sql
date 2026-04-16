-- PaperTrader database schema
-- Run this in your Supabase SQL editor

-- Trades table
create table if not exists trades (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  symbol text not null,
  side text check (side in ('long', 'short')) not null,
  entry_price numeric not null,
  exit_price numeric,
  quantity numeric not null,
  pnl numeric,
  notes text default '',
  tags text[] default '{}',
  emotion text default 'Neutral',
  date date not null default current_date,
  status text check (status in ('open', 'closed')) default 'open',
  created_at timestamptz default now()
);

-- Row Level Security
alter table trades enable row level security;

-- Users can only see/modify their own trades
create policy "Users can view own trades" on trades
  for select using (auth.uid() = user_id);

create policy "Users can insert own trades" on trades
  for insert with check (auth.uid() = user_id);

create policy "Users can update own trades" on trades
  for update using (auth.uid() = user_id);

create policy "Users can delete own trades" on trades
  for delete using (auth.uid() = user_id);

-- Index for fast lookups
create index if not exists idx_trades_user_date on trades(user_id, date);
