-- SeaStay.bg seed data
-- Run after supabase-schema.sql.

insert into public.apartments (
  slug,
  name_bg,
  name_en,
  city_bg,
  city_en,
  description_bg,
  description_en,
  capacity,
  min_nights,
  bedrooms_bg,
  bedrooms_en,
  amenities,
  cover_url
)
values
(
  'pomorie-6-3',
  'Pomorie 6.3',
  'Pomorie 6.3',
  'Поморие',
  'Pomorie',
  'Уютен апартамент на метри от морето в Поморие. Идеален за семейство или група приятели до 4 души. Светъл и просторен, с всички удобства за приятен престой.',
  'Cozy apartment just steps from the sea in Pomorie. Perfect for a family or group of up to 4. Bright and spacious, with all the amenities for a pleasant stay.',
  4,
  3,
  '2 стаи / 2 спални зони — една отделна спалня + спална зона в хола',
  '2 rooms / 2 sleeping areas — one separate bedroom + sleeping area in the living room',
  '["wifi", "ac", "kitchen", "washer", "terrace", "seaview", "nearSea", "parkingPaid"]'::jsonb,
  null
),
(
  'apartment-george',
  'Apartment George',
  'Apartment George',
  'Бургас',
  'Burgas',
  'Елегантен апартамент в централната част на Бургас, на метри от морето и Морската градина. Подходящ за до 4 гости.',
  'Elegant apartment in central Burgas, steps from the sea and the Sea Garden. Suitable for up to 4 guests.',
  4,
  3,
  '1 отделна спалня + 1 разтегателен диван в хола',
  '1 separate bedroom + 1 sofa bed in the living room',
  '["wifi", "ac", "kitchen", "washer", "terrace", "seaview", "nearSea", "parking"]'::jsonb,
  null
)
on conflict (slug) do update set
  name_bg = excluded.name_bg,
  name_en = excluded.name_en,
  city_bg = excluded.city_bg,
  city_en = excluded.city_en,
  description_bg = excluded.description_bg,
  description_en = excluded.description_en,
  capacity = excluded.capacity,
  min_nights = excluded.min_nights,
  bedrooms_bg = excluded.bedrooms_bg,
  bedrooms_en = excluded.bedrooms_en,
  amenities = excluded.amenities;

insert into public.apartment_prices (apartment_id, month, price_eur)
select apartments.id, prices.month, prices.price_eur
from public.apartments
join (
  values
    ('pomorie-6-3', 5, 90::numeric),
    ('pomorie-6-3', 6, 110::numeric),
    ('pomorie-6-3', 7, 140::numeric),
    ('pomorie-6-3', 8, 120::numeric),
    ('pomorie-6-3', 9, 100::numeric),
    ('apartment-george', 5, 80::numeric),
    ('apartment-george', 6, 90::numeric),
    ('apartment-george', 7, 115::numeric),
    ('apartment-george', 8, 120::numeric),
    ('apartment-george', 9, null::numeric)
) as prices(slug, month, price_eur)
  on apartments.slug = prices.slug
on conflict (apartment_id, month) do update set
  price_eur = excluded.price_eur;

insert into public.site_settings (id, phone, email, viber_enabled, whatsapp_enabled)
values (1, '+359876110160', 'bibigrozeva@gmail.com', true, true)
on conflict (id) do update set
  phone = excluded.phone,
  email = excluded.email,
  viber_enabled = excluded.viber_enabled,
  whatsapp_enabled = excluded.whatsapp_enabled;
