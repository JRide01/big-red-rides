-- Denison Rides: save sign-up details (full name, class year, terms) on the profile.
-- The sign-up form sends them as account metadata; this trigger copies them over.

alter table public.profiles
  add column terms_accepted_at timestamptz,
  add column terms_version text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  yr smallint;
begin
  -- Only accept a plausible 4-digit class year; anything else is left blank.
  if (meta ->> 'class_year') ~ '^\d{4}$' and (meta ->> 'class_year')::int between 2020 and 2040 then
    yr := (meta ->> 'class_year')::smallint;
  end if;

  insert into public.profiles (id, email, full_name, class_year, terms_accepted_at, terms_version)
  values (
    new.id,
    new.email,
    nullif(left(trim(meta ->> 'full_name'), 60), ''),
    yr,
    case when meta ? 'terms_version' then now() end,
    left(meta ->> 'terms_version', 20)
  );
  return new;
end;
$$;
