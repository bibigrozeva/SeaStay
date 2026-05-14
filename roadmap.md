# SeaStay.bg — Roadmap

Полу-завършен фронтенд скелет на сайта. Следните стъпки трябва да бъдат завършени за пълна функционалност.

## ✅ Завършено (тази версия)
- Двуезичен интерфейс (BG / EN) с превключвател в хедъра
- Отзивчив дизайн (мобилен / таблет / десктоп)
- Морска луксозна тема с design system (HSL токени, златни акценти, serif заглавия)
- Начална страница с морски колаж според макета
- Карти за двата апартамента
- Страница списък апартаменти
- Детайлна страница апартамент с цени по месеци, удобства, правила
- Форма за резервация с валидация на минимум 3 нощувки
- Заключване на септември за Apartment George
- Контактна страница
- Заглушен админ панел на `/admin`
- SEO meta tags

---

## 🔜 Стъпки за завършване

### 1. Backend — Lovable Cloud / Supabase
В чата на Lovable напишете: **„Enable Lovable Cloud“**.
След това поискайте от агента да създаде следните таблици:

```sql
-- Apartments (редактируеми от админ)
create table apartments (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_bg text, name_en text,
  city_bg text, city_en text,
  description_bg text, description_en text,
  capacity int default 4,
  min_nights int default 3,
  amenities jsonb default '[]'::jsonb,
  cover_url text,
  created_at timestamptz default now()
);

-- Снимки
create table apartment_photos (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references apartments(id) on delete cascade,
  url text not null,
  position int default 0,
  is_cover boolean default false
);

-- Цени по месец
create table apartment_prices (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references apartments(id) on delete cascade,
  month int not null check (month between 1 and 12),
  price_eur numeric, -- NULL = месецът е затворен
  unique (apartment_id, month)
);

-- Заключени дни (ръчно от админа или маркирани като резервирани)
create table apartment_locked_dates (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references apartments(id) on delete cascade,
  date date not null,
  reason text, -- 'manual_lock' | 'booked' | 'month_closed'
  unique (apartment_id, date)
);

-- Резервации
create type booking_status as enum ('pending', 'confirmed', 'declined', 'cancelled');
create table bookings (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references apartments(id),
  check_in date not null,
  check_out date not null,
  guests int not null,
  first_name text, last_name text,
  phone text, email text,
  payment_method text,
  message text,
  total_eur numeric,
  status booking_status default 'pending',
  created_at timestamptz default now()
);

-- User roles (за админ достъп — НИКОГА не дръж role в profiles)
create type app_role as enum ('admin', 'user');
create table user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);

-- Контакти / редактируеми текстове
create table site_settings (
  id int primary key default 1,
  phone text,
  email text,
  viber_enabled boolean default true,
  whatsapp_enabled boolean default true,
  hero_subtitle_bg text,
  hero_subtitle_en text
);
```

### 2. RLS политики
- `apartments`, `apartment_photos`, `apartment_prices`, `apartment_locked_dates`, `site_settings`: публичен SELECT, INSERT/UPDATE/DELETE само за admin (`has_role(auth.uid(), 'admin')`)
- `bookings`: публичен INSERT (за да може гостите да изпращат заявки), SELECT/UPDATE само за admin
- `user_roles`: SELECT само за самия user, INSERT само за admin

### 3. Storage
Създайте bucket `apartment-photos` (публичен read).

### 4. Auth за админ
- Активирайте Email/Password провайдъра
- Създайте първи admin user ръчно през Supabase dashboard
- Добавете запис в `user_roles` с role='admin'
- Защитете `/admin` route с проверка на `has_role`

### 5. Резервационна логика
Заменете локалната валидация в `src/pages/Booking.tsx` с:
- Заявка към `apartment_locked_dates` за избрания апартамент в избрания период
- Ако има пресичане → бутонът се disable-ва
- Ако е свободно → INSERT в `bookings` със status='pending'
- Trigger / Edge Function изпраща имейл на bibigrozeva@gmail.com

### 6. Имейл известия
- Активирайте Lovable Emails в Cloud
- Конфигурирайте sender domain (notify.seastay.bg)
- Scaffold transactional email templates:
  - `booking-request` → към собственика при нова заявка
  - `booking-confirmed` → към госта при потвърждение
  - `booking-declined` → към госта при отказ

### 7. Админ панел (`/admin`)
Заменете заглушката със секции:
- **Резервации**: списък pending → бутони Confirm / Decline; при confirm автоматично добави всички дни между check_in и check_out в `apartment_locked_dates`
- **Календар**: визуален месечен календар със заключване / отключване на дни
- **Месеци**: бутон „Затвори целия месец" → масов lock + price=NULL
- **Снимки**: drag-to-reorder, upload към Storage, set as cover
- **Цени**: inline редакция на месечните цени
- **Описания / удобства**: rich text BG + EN
- **Контакти**: телефон, имейл, Viber/WhatsApp toggle
- **Ръчна резервация**: форма за добавяне на резервация от името на гост (напр. от телефонно обаждане)

### 8. Замяна на статичните данни
Файлът `src/data/apartments.ts` сега е fallback. След като Cloud е активиран:
- Създайте hook `useApartments()` който чете от таблицата `apartments`
- Замяна в `Index`, `Apartments`, `ApartmentDetail`, `Booking`

### 9. Vercel deploy (когато решите)
Проектът работи и през „Publish" бутона на Lovable. За Vercel:
1. Свържете GitHub repo от Lovable
2. Импортирайте в Vercel (vite preset, auto-detected)
3. Build command: `bun run build`, output: `dist`
4. Добавете env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (Lovable Cloud ги подава автоматично, но за Vercel трябват ръчно)

### 10. Custom domain
В Lovable: Settings → Custom Domain → seastay.bg

---

## 📋 Допълнителни идеи (опционално)
- Галерия с lightbox на детайлната страница
- iCal export за синхронизация с Booking.com / Airbnb
- Multi-step booking wizard
- Date range picker (react-day-picker) с визуално маркирани заети дни
- Reviews / отзиви секция
- Google Maps embed за всеки апартамент
- WhatsApp click-to-chat бутон floating в долен десен ъгъл

---

## 🗂 Структура на проекта
```
src/
├── i18n/                  # BG/EN превод и context
│   ├── translations.ts
│   └── LanguageContext.tsx
├── data/
│   └── apartments.ts      # статични данни → ще бъдат заменени с Supabase queries
├── components/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── HeroCollage.tsx
│   ├── ApartmentCard.tsx
│   └── ui/                # shadcn компоненти
├── pages/
│   ├── Index.tsx
│   ├── Apartments.tsx
│   ├── ApartmentDetail.tsx
│   ├── Booking.tsx
│   ├── Contact.tsx
│   ├── Admin.tsx          # заглушка → пълна имплементация TODO
│   └── NotFound.tsx
├── assets/                # генерирани снимки (sea-*, apt-*)
├── index.css              # design tokens (HSL, gradients, shadows)
└── App.tsx                # routes + providers
```

## 🎨 Design tokens (semantic, всичко в `index.css`)
- `--primary` deep navy
- `--gold` warm gold
- `--background` cream
- `--gradient-sunset`, `--gradient-cream`, `--gradient-sea`
- `--shadow-card`, `--shadow-gold`, `--shadow-soft`
- Шрифтове: **Cormorant Garamond** (serif headings), **Inter** (sans body)

Никога не използвайте цветове директно (`text-white`, `bg-blue-500`). Винаги semantic tokens (`text-primary`, `bg-gold`, и т.н.).
