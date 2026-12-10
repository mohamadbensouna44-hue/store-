create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  data jsonb not null
);
-- Lock the table: only the server (service key) can touch it.
alter table public.orders enable row level security;
