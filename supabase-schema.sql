-- SeaStay.bg Supabase schema
-- Run this in Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'booking_status') then
    create type booking_status as enum ('pending', 'confirmed', 'declined', 'cancelled');
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type app_role as enum ('admin', 'user');
  end if;
end $$;

create table if not exists public.apartments (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_bg text not null,
  name_en text not null,
  city_bg text not null,
  city_en text not null,
  description_bg text not null,
  description_en text not null,
  capacity int default 4 not null,
  min_nights int default 3 not null,
  bedrooms_bg text,
  bedrooms_en text,
  amenities jsonb default '[]'::jsonb not null,
  cover_url text,
  created_at timestamptz default now() not null
);

create table if not exists public.apartment_photos (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references public.apartments(id) on delete cascade not null,
  url text not null,
  position int default 0 not null,
  is_cover boolean default false not null
);

create table if not exists public.apartment_prices (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references public.apartments(id) on delete cascade not null,
  month int not null check (month between 1 and 12),
  price_eur numeric,
  unique (apartment_id, month)
);

create table if not exists public.apartment_locked_dates (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references public.apartments(id) on delete cascade not null,
  date date not null,
  reason text not null check (reason in ('manual_lock', 'booked', 'month_closed')),
  unique (apartment_id, date)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references public.apartments(id) not null,
  check_in date not null,
  check_out date not null,
  guests int not null check (guests between 1 and 4),
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text not null,
  payment_method text,
  message text,
  total_eur numeric not null default 0,
  status booking_status default 'pending' not null,
  created_at timestamptz default now() not null
);

create table if not exists public.booking_audit (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete cascade not null,
  action text not null,
  actor_id uuid references auth.users(id),
  created_at timestamptz default now() not null
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);

create table if not exists public.site_settings (
  id int primary key default 1,
  phone text not null default '+359876110160',
  email text not null default 'bibigrozeva@gmail.com',
  viber_enabled boolean default true not null,
  whatsapp_enabled boolean default true not null,
  hero_subtitle_bg text,
  hero_subtitle_en text,
  constraint site_settings_singleton check (id = 1)
);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(auth.uid(), 'admin');
$$;

alter table public.apartments enable row level security;
alter table public.apartment_photos enable row level security;
alter table public.apartment_prices enable row level security;
alter table public.apartment_locked_dates enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_audit enable row level security;
alter table public.user_roles enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Public can read apartments" on public.apartments;
create policy "Public can read apartments" on public.apartments for select to anon, authenticated using (true);
drop policy if exists "Admins can manage apartments" on public.apartments;
create policy "Admins can manage apartments" on public.apartments for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read apartment photos" on public.apartment_photos;
create policy "Public can read apartment photos" on public.apartment_photos for select to anon, authenticated using (true);
drop policy if exists "Admins can manage apartment photos" on public.apartment_photos;
create policy "Admins can manage apartment photos" on public.apartment_photos for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read apartment prices" on public.apartment_prices;
create policy "Public can read apartment prices" on public.apartment_prices for select to anon, authenticated using (true);
drop policy if exists "Admins can manage apartment prices" on public.apartment_prices;
create policy "Admins can manage apartment prices" on public.apartment_prices for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read locked dates" on public.apartment_locked_dates;
create policy "Public can read locked dates" on public.apartment_locked_dates for select to anon, authenticated using (true);
drop policy if exists "Admins can manage locked dates" on public.apartment_locked_dates;
create policy "Admins can manage locked dates" on public.apartment_locked_dates for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Guests can create booking requests" on public.bookings;
create policy "Guests can create booking requests" on public.bookings for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "Admins can read bookings" on public.bookings;
create policy "Admins can read bookings" on public.bookings for select to authenticated using (public.is_admin());
drop policy if exists "Admins can update bookings" on public.bookings;
create policy "Admins can update bookings" on public.bookings for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can read booking audit" on public.booking_audit;
create policy "Admins can read booking audit" on public.booking_audit for select to authenticated using (public.is_admin());
drop policy if exists "Admins can create booking audit" on public.booking_audit;
create policy "Admins can create booking audit" on public.booking_audit for insert to authenticated with check (public.is_admin());

drop policy if exists "Users can read own roles" on public.user_roles;
create policy "Users can read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Admins can manage user roles" on public.user_roles;
create policy "Admins can manage user roles" on public.user_roles for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.site_settings (id, phone, email, viber_enabled, whatsapp_enabled)
values (1, '+359876110160', 'bibigrozeva@gmail.com', true, true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('apartment-photos', 'apartment-photos', true)
on conflict (id) do nothing;

drop policy if exists "Public can view apartment photos bucket" on storage.objects;
create policy "Public can view apartment photos bucket"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'apartment-photos');

drop policy if exists "Admins can upload apartment photos" on storage.objects;
create policy "Admins can upload apartment photos"
on storage.objects for insert
to authenticated
with check (bucket_id = 'apartment-photos' and public.is_admin());

drop policy if exists "Admins can update apartment photos bucket" on storage.objects;
create policy "Admins can update apartment photos bucket"
on storage.objects for update
to authenticated
using (bucket_id = 'apartment-photos' and public.is_admin())
with check (bucket_id = 'apartment-photos' and public.is_admin());

drop policy if exists "Admins can delete apartment photos bucket" on storage.objects;
create policy "Admins can delete apartment photos bucket"
on storage.objects for delete
to authenticated
using (bucket_id = 'apartment-photos' and public.is_admin());
