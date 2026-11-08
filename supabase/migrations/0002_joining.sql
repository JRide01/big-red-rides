-- Denison Rides: rules for requesting to join a ride
-- Run after 0001_init.sql (Supabase SQL Editor, or `supabase db push`).

-- ─────────────────────────────────────────────────────────────
-- Only open, upcoming rides can take new join requests.
-- ─────────────────────────────────────────────────────────────
create or replace function public.is_ride_joinable(rid uuid)
returns boolean
language sql stable
security definer set search_path = public
as $$
  select exists (
    select 1 from rides
     where id = rid and status = 'open' and depart_at > now()
  );
$$;

drop policy "Users can request to join others' rides" on public.ride_members;
create policy "Users can request to join others' rides"
  on public.ride_members for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and not public.is_ride_host(ride_id)
    and public.is_ride_joinable(ride_id)
  );

-- ─────────────────────────────────────────────────────────────
-- Seat bookkeeping, now aware of post type:
--   offer / split → accepted seats count against rides.seats, and the
--                   host can't accept more people than there are seats
--   request       → the "members" are drivers offering a ride; accepting
--                   one driver fills the request
-- ─────────────────────────────────────────────────────────────
create or replace function public.sync_seats_filled()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  rid uuid := coalesce(new.ride_id, old.ride_id);
  r rides%rowtype;
  filled int;
begin
  select * into r from rides where id = rid;
  if not found then
    return null; -- ride was deleted (cascade)
  end if;

  if r.kind = 'request' then
    select case when exists (
             select 1 from ride_members where ride_id = rid and status = 'accepted'
           ) then r.seats else 0 end
      into filled;
  else
    select coalesce(sum(seats), 0) into filled
      from ride_members where ride_id = rid and status = 'accepted';
    if filled > r.seats then
      raise exception 'Not enough seats left on this ride.';
    end if;
  end if;

  update rides
     set seats_filled = filled,
         status = case
                    when status in ('open', 'full') and filled >= seats then 'full'
                    when status = 'full' and filled < seats then 'open'
                    else status
                  end
   where id = rid;
  return null;
end;
$$;
