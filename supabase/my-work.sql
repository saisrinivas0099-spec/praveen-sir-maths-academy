create table if not exists public.psma_my_work (
  id integer primary key check (id = 1),
  tasks jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.psma_my_work enable row level security;

-- No anon/authenticated read or write policies: access is only through the
-- Vercel API using the server-side service-role key after Admin PIN validation.
revoke all on public.psma_my_work from anon, authenticated;
grant all on public.psma_my_work to service_role;
