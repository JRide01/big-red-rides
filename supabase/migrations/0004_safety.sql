-- Denison Rides: trust and safety
--   admins   who can review reports (changed only from the SQL editor)
--   reports  a student flags a ride, chat, comment or person

-- ─────────────────────────────────────────────────────────────
-- Admins. No policies on purpose: nobody can read or change this
-- table from the app. Add or remove admins here, in the SQL editor.
-- ─────────────────────────────────────────────────────────────
create table public.admins (
  user_id     uuid primary key references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable
security definer set search_path = public
as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- ─────────────────────────────────────────────────────────────
-- Reports
-- ─────────────────────────────────────────────────────────────
create table public.reports (
  id                uuid primary key default gen_random_uuid(),
  reporter_id       uuid not null references public.profiles (id) on delete cascade,
  ride_id           uuid references public.rides (id) on delete set null,
  reported_user_id  uuid references public.profiles (id) on delete set null,
  context           text not null check (context in ('ride', 'chat', 'comment', 'user')),
  reason            text not null check (reason in ('unsafe', 'harassment', 'spam', 'not_student', 'no_show', 'other')),
  details           text check (char_length(details) <= 1000),
  status            text not null default 'open' check (status in ('open', 'resolved')),
  admin_note        text check (char_length(admin_note) <= 1000),
  created_at        timestamptz not null default now(),
  resolved_at       timestamptz
);

create index reports_open_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;

create policy "Students can file reports as themselves"
  on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());

create policy "Reporters see their own reports; admins see all"
  on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());

create policy "Admins can resolve reports"
  on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Admins can cancel any ride (for example after a report).
create policy "Admins can update any ride"
  on public.rides for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- The first account (the project owner) is the first admin.
insert into public.admins (user_id)
select id from public.profiles order by created_at limit 1
on conflict do nothing;
