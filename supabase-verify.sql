-- SeaStay.bg Supabase verification queries
-- Run in SQL Editor after schema, seed, auth users, and admin roles.

select 'apartments' as check_name, count(*) as count from public.apartments
union all
select 'apartment_prices', count(*) from public.apartment_prices
union all
select 'site_settings', count(*) from public.site_settings
union all
select 'admin_roles', count(*) from public.user_roles where role = 'admin'
union all
select 'storage_bucket', count(*) from storage.buckets where id = 'apartment-photos';

select
  users.email,
  roles.role
from auth.users users
left join public.user_roles roles on roles.user_id = users.id
where lower(users.email) in (
  'bibigrozeva@gmail.com'
)
order by users.email;
