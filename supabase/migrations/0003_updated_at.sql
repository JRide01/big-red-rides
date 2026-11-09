-- Denison Rides: remember when rides and join requests last changed.
-- The notification emailer only sends for changes made in the last
-- couple of minutes, so a link can't be replayed to spam someone.

alter table public.rides        add column updated_at timestamptz not null default now();
alter table public.ride_members add column updated_at timestamptz not null default now();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger rides_touch
  before update on public.rides
  for each row execute function public.touch_updated_at();

create trigger ride_members_touch
  before update on public.ride_members
  for each row execute function public.touch_updated_at();
