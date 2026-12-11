create table if not exists public.psma_test_series (
  id integer primary key check (id = 1),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.psma_test_series enable row level security;
grant select on public.psma_test_series to anon, authenticated;
drop policy if exists "Public can read published test series" on public.psma_test_series;
create policy "Public can read published test series"
on public.psma_test_series for select to anon, authenticated using (true);
-- Only the Vercel API writes using the service-role key. Never expose that key in frontend code.

grant all on public.psma_test_series to service_role;
