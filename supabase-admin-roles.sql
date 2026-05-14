-- Run this after creating/signing up the admin users in Supabase Auth.
-- It grants admin role to the listed emails when matching auth.users rows exist.

insert into public.user_roles (user_id, role)
select id, 'admin'::app_role
from auth.users
where lower(email) in (
  'bibigrozeva@gmail.com'
)
on conflict (user_id, role) do nothing;

select email, id
from auth.users
where lower(email) in (
  'bibigrozeva@gmail.com'
);
