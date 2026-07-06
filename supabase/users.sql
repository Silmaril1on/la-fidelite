create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  first_name text,
  last_name text,
  email text not null unique,
  is_admin boolean not null default false,
  image_url jsonb,
  country text,
  city text,
  address text,
  phone_number text,
  location_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users
  add column if not exists is_admin boolean not null default false;

alter table public.users
  add column if not exists first_name text;

alter table public.users
  add column if not exists last_name text;

alter table public.users
  add column if not exists image_url jsonb;

alter table public.users
  add column if not exists country text;

alter table public.users
  add column if not exists city text;

alter table public.users
  add column if not exists address text;

alter table public.users
  add column if not exists phone_number text;

alter table public.users
  add column if not exists location_url text;

alter table public.users enable row level security;

create policy "Users can read their own profile"
  on public.users
  for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.users
  for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.users
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_users_updated_at on public.users;

create trigger set_users_updated_at
  before update on public.users
  for each row
  execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, display_name, email, image_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'userName', new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    case
      when coalesce(new.raw_user_meta_data->>'image_url', new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture') is null
        then null
      else jsonb_build_object(
        'sm', coalesce(new.raw_user_meta_data->>'image_url', new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
        'md', coalesce(new.raw_user_meta_data->>'image_url', new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
      )
    end
  )
  on conflict (id) do update
    set
      display_name = excluded.display_name,
      email = excluded.email,
      image_url = excluded.image_url,
      updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();
