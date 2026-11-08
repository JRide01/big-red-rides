-- Denison Rides: initial schema
-- Paste this into the Supabase SQL Editor (or run with `supabase db push`).

-- ─────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────
create type ride_kind     as enum ('offer', 'request', 'split');
create type ride_category as enum ('airport', 'weekend', 'break', 'local');
create type ride_status   as enum ('open', 'full', 'completed', 'cancelled');
create type member_status as enum ('pending', 'accepted', 'declined', 'left');

-- ─────────────────────────────────────────────────────────────
-- Denison-only sign-up: reject any non-@denison.edu email at the
-- database level, so it can't be bypassed from the client.
-- ─────────────────────────────────────────────────────────────
create or replace function public.enforce_denison_email()
returns trigger
language plpgsql
as $$
begin
  if new.email is null or lower(new.email) not like '%@denison.edu' then
    raise exception 'Only @denison.edu email addresses can sign up.';
  end if;
  return new;
end;
$$;

create trigger enforce_denison_email
  before insert or update of email on auth.users
  for each row execute function public.enforce_denison_email();

-- ─────────────────────────────────────────────────────────────
-- Users (public profile; auth.users holds the login itself)
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique,
  full_name   text,
  class_year  smallint check (class_year between 2020 and 2040),
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- Rides: one table for all three post types
--   offer   → driver with empty seats, price_per_seat
--   request → passenger looking for a ride, seats = seats needed
--   split   → Uber/Lyft split, seats = spots open for others,
--             est_total_cost is divided among riders
-- ─────────────────────────────────────────────────────────────
create table public.rides (
  id              uuid primary key default gen_random_uuid(),
  host_id         uuid not null references public.profiles (id) on delete cascade,
  kind            ride_kind not null,
  category        ride_category not null,
  origin          text not null default 'Denison University',
  destination     text not null,
  depart_at       timestamptz not null,
  flexible_mins   smallint not null default 0,
  seats           smallint not null check (seats between 1 and 8),
  seats_filled    smallint not null default 0,
  price_per_seat  numeric(7,2) check (price_per_seat >= 0),
  est_total_cost  numeric(7,2) check (est_total_cost >= 0),
  notes           text check (char_length(notes) <= 1000),
  status          ride_status not null default 'open',
  created_at      timestamptz not null default now()
);

create index rides_feed_idx on public.rides (status, depart_at);
create index rides_category_idx on public.rides (category);

-- ─────────────────────────────────────────────────────────────
-- Requests to join a ride (the matching step)
-- ─────────────────────────────────────────────────────────────
create table public.ride_members (
  id          uuid primary key default gen_random_uuid(),
  ride_id     uuid not null references public.rides (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  seats       smallint not null default 1 check (seats between 1 and 8),
  status      member_status not null default 'pending',
  note        text check (char_length(note) <= 500),
  created_at  timestamptz not null default now(),
  unique (ride_id, user_id)
);

-- Keep rides.seats_filled and rides.status in sync with accepted members.
create or replace function public.sync_seats_filled()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  rid uuid := coalesce(new.ride_id, old.ride_id);
  filled int;
begin
  select coalesce(sum(seats), 0) into filled
  from ride_members where ride_id = rid and status = 'accepted';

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

create trigger ride_members_sync
  after insert or update or delete on public.ride_members
  for each row execute function public.sync_seats_filled();

-- ─────────────────────────────────────────────────────────────
-- Public comments on a ride (anyone signed in can see these)
-- ─────────────────────────────────────────────────────────────
create table public.ride_comments (
  id          uuid primary key default gen_random_uuid(),
  ride_id     uuid not null references public.rides (id) on delete cascade,
  author_id   uuid not null references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 1000),
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Private group chat: only the host and accepted members
-- ─────────────────────────────────────────────────────────────
create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  ride_id     uuid not null references public.rides (id) on delete cascade,
  sender_id   uuid not null references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 2000),
  created_at  timestamptz not null default now()
);

create index messages_ride_idx on public.messages (ride_id, created_at);

-- ─────────────────────────────────────────────────────────────
-- Helpers for security rules
-- ─────────────────────────────────────────────────────────────
create or replace function public.is_ride_host(rid uuid)
returns boolean
language sql stable
security definer set search_path = public
as $$
  select exists (select 1 from rides where id = rid and host_id = auth.uid());
$$;

create or replace function public.is_ride_participant(rid uuid)
returns boolean
language sql stable
security definer set search_path = public
as $$
  select public.is_ride_host(rid)
      or exists (
           select 1 from ride_members
            where ride_id = rid and user_id = auth.uid() and status = 'accepted'
         );
$$;

-- ─────────────────────────────────────────────────────────────
-- Row Level Security (who can read/write what)
-- ─────────────────────────────────────────────────────────────
alter table public.profiles      enable row level security;
alter table public.rides         enable row level security;
alter table public.ride_members  enable row level security;
alter table public.ride_comments enable row level security;
alter table public.messages      enable row level security;

-- profiles
create policy "Signed-in users can view profiles"
  on public.profiles for select to authenticated using (true);
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- rides
create policy "Signed-in users can view rides"
  on public.rides for select to authenticated using (true);
create policy "Users can post rides as themselves"
  on public.rides for insert to authenticated with check (host_id = auth.uid());
create policy "Hosts can edit their rides"
  on public.rides for update to authenticated
  using (host_id = auth.uid()) with check (host_id = auth.uid());
create policy "Hosts can delete their rides"
  on public.rides for delete to authenticated using (host_id = auth.uid());

-- ride_members
create policy "Members and hosts can view join requests"
  on public.ride_members for select to authenticated
  using (user_id = auth.uid() or public.is_ride_host(ride_id));
create policy "Users can request to join others' rides"
  on public.ride_members for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and not public.is_ride_host(ride_id));
create policy "Hosts can accept or decline"
  on public.ride_members for update to authenticated
  using (public.is_ride_host(ride_id))
  with check (public.is_ride_host(ride_id) and status in ('accepted', 'declined'));
create policy "Members can leave a ride"
  on public.ride_members for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status = 'left');

-- ride_comments
create policy "Signed-in users can read comments"
  on public.ride_comments for select to authenticated using (true);
create policy "Users can comment as themselves"
  on public.ride_comments for insert to authenticated with check (author_id = auth.uid());
create policy "Authors can delete their comments"
  on public.ride_comments for delete to authenticated using (author_id = auth.uid());

-- messages
create policy "Participants can read the group chat"
  on public.messages for select to authenticated
  using (public.is_ride_participant(ride_id));
create policy "Participants can send to the group chat"
  on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_ride_participant(ride_id));

-- Live updates for chat and the feed
alter publication supabase_realtime add table public.messages, public.rides;
