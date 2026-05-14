# SeaStay.bg — Background Roadmap Before Final Content

This roadmap is based on the current code audit. The site builds and has a good visual frontend shell, but it is not yet a complete working booking website. The important hidden work comes first. Photos and final text are intentionally last.

## Current State

- ✅ Vite + React app with BG/EN language switch.
- ✅ Static apartment data in `src/data/apartments.ts`.
- ✅ Booking form now creates pending booking requests in browser storage for local development.
- ✅ `/admin` now has a local access gate, availability controls, booking management and editable site/apartment settings.
- ✅ Contact page has phone, email and Viber link.
- ✅ Build passes.
- ✅ Tests pass, including booking logic tests.
- ✅ Lint now has no errors or warnings.
- ✅ Supabase public connection verified from the app environment.
- ✅ Supabase seed data verified over the public API: 2 apartments, 10 price rows, 1 settings row.
- ✅ Public apartment, contact/settings and availability reads are wired to Supabase with local fallback.
- ✅ Booking submit is wired to create Supabase booking requests first, with local fallback.

## Phase 1 — Core Booking System

Goal: a guest can submit a real booking request and the owner can act on it.

- ✅ Replace console-only booking submit with typed booking persistence for local development.
- ✅ Add Supabase booking insert path for production booking requests.
- ✅ Store booking requests with:
  - ✅ apartment
  - ✅ check-in / check-out
  - ✅ guests
  - ✅ name
  - ✅ phone
  - ✅ email
  - ✅ payment preference
  - ✅ message
  - ✅ total price
  - ✅ status: pending, confirmed, declined, cancelled
- ✅ Add shared booking validation for local development:
  - ✅ minimum 3 nights validation implemented in shared booking logic
  - ✅ max 4 guests validation implemented in shared booking logic
  - ✅ check-out after check-in validation implemented in shared booking logic
  - ✅ dates not already locked/booked validation implemented against stored pending/confirmed requests
  - ✅ price still valid at submit time validation implemented against current apartment pricing
  - Production server-side enforcement still needs the backend/Supabase setup.
- Send owner notification when a new request is created. Needs email provider/backend setup.
- Send guest email when a booking is confirmed or declined. Needs email provider/backend setup.
- ✅ Show proper loading, success and error states in the booking form.
- ✅ Add booking logic tests for nights, mixed-month pricing, unavailable months, required fields, stored pending requests and conflicts.

## Phase 2 — Availability And Pricing Logic

Goal: the website should prevent accidental double bookings.

- ✅ Add a local availability calendar source.
- ✅ Add Supabase locked-date availability read path for production.
- ✅ Store locked dates per apartment.
- ✅ Store closed months or unavailable periods.
- ✅ Use a date range picker instead of separate date inputs.
- ✅ Visually disable unavailable dates in the booking calendar.
- ✅ Check the full selected date range, not only the check-in month.
- ✅ Handle reservations crossing two months with correct mixed pricing.
- ✅ Recalculate the total from shared booking/availability logic before booking submit.
- ✅ Add manual locks for owner/private use.
- ✅ Add Supabase manual date lock/unlock path for authenticated admins.
- ✅ Add local admin availability management:
  - ✅ local admin access gate
  - ✅ close/open individual dates
  - ✅ close/open months
  - ✅ view current/upcoming booking requests
  - ✅ view past booking requests
- Production owner-only admin access still needs Supabase Auth or another secure auth provider.
- Add optional iCal import/export for Booking.com / Airbnb sync. Needs decision on external channel/calendar workflow.

## Phase 3 — Admin Area

Goal: the owner can manage the business without editing code.

- ✅ Add local admin login gate with `VITE_ADMIN_ACCESS_CODE`.
- ✅ Protect `/admin` locally behind the access gate.
- ✅ Add Supabase Auth login form for production admin access.
- ✅ Add Supabase admin role check against `user_roles`.
- Production admin access still needs confirmed Auth user/password and verified `admin_roles = 1` for `bibigrozeva@gmail.com`.
- Full server-side page hiding is not possible in this Vite SPA alone; Supabase RLS protects production data access.
- ✅ Add admin sections:
  - ✅ pending bookings
  - ✅ confirm / decline / cancel booking
  - ✅ manual booking creation
  - ✅ calendar lock / unlock
  - ✅ monthly price editing
  - ✅ month open / close controls
  - ✅ contact details editing
  - ✅ apartment descriptions editing
  - ✅ amenities editing
  - ✅ local photo URL add / remove / set cover / ordering
- Real file upload still needs Supabase Storage or another storage provider.
- ✅ Add Supabase admin write paths for bookings, date locks, prices, descriptions, amenities, contacts and photo URLs.
- ✅ On confirmation, automatically lock every booked night.
- ✅ Keep an audit trail for booking creation and status changes.
- ✅ Apply local admin edits to public apartment/contact pages during local testing.

## Phase 4 — Contact And Communication

Goal: users can reach the owner reliably from any device.

- ✅ Add WhatsApp click-to-chat.
- ✅ Keep Viber, but add fallback text because Viber deep links may fail on desktop.
- ✅ Centralize phone/email/social links in one settings source.
- ✅ Add local tracking events for:
  - ✅ phone click
  - ✅ email click
  - ✅ Viber click
  - ✅ WhatsApp click
  - ✅ booking submit
- ✅ Decide whether emails come from Lovable Emails, Supabase Edge Function, Resend, or another provider: Resend via Supabase Edge Function.
- ✅ Prepare Supabase Edge Function source for Resend booking emails.
- Deploy Supabase Edge Function and add `RESEND_API_KEY` as a Supabase secret. Needs rotated Resend key and Supabase function deployment.
- Configure sender domain, for example `notify.seastay.bg`. Needs Resend domain verification/DNS.

## Phase 5 — SEO And Production Setup

Goal: the deployed site should be indexable, shareable and stable.

- ✅ Replace the current Lovable Open Graph image URL.
- ✅ Add unique meta titles and descriptions per route.
- ✅ Add apartment-specific Open Graph data.
- ✅ Add `sitemap.xml`.
- ✅ Add canonical URLs for all real pages.
- ✅ Confirm/update `robots.txt` for production.
- ✅ Add structured data:
  - ✅ lodging business
  - ✅ apartment/accommodation
  - ✅ breadcrumbs
- Add custom domain `seastay.bg`.
- Confirm SSL.
- Add production environment variables in the chosen hosting provider.
- ✅ Add a 404 page that matches the site design and language.

## Phase 6 — Reliability, Tests And Code Quality

Goal: changes should be safer before real guests use the site.

- ✅ Replace dummy-only coverage with real domain tests.
- Add tests for:
  - ✅ booking min-night validation
  - ✅ check-out after check-in
  - ✅ closed month/date handling
  - ✅ language switch
  - ✅ apartment detail route
  - ✅ not-found route
  - ✅ contact links render correctly
- ✅ Add form schema validation with `zod` or `react-hook-form`.
- ✅ Add error boundaries for unexpected page failures.
- ✅ Add loading/empty/error components for dynamic data.
- ✅ Split reusable booking price/date logic into tested utility functions.
- ✅ Keep Lighthouse checks for final deployed QA in Phase 10.
- ✅ Fix or intentionally silence the remaining Fast Refresh warnings from shared UI exports.
- ✅ Update Browserslist data before final deployment.

## Phase 7 — Legal And Trust

Goal: guests understand the rules before they book.

- ✅ Add Privacy Policy.
- ✅ Add Terms / Booking Conditions.
- ✅ Add cancellation policy.
- ✅ Add GDPR notice near booking/contact forms.
- ✅ Add payment/deposit policy.
- ✅ Add house rules page or section.
- ✅ Add owner/company details section; final legal entity confirmation remains in Phase 10.
- ✅ Add cookie banner only if analytics or marketing cookies require it; no banner is needed until analytics/marketing cookies are enabled.

## Phase 8 — Performance And UX Polish

Goal: the site should feel fast and polished before content replacement.

- ✅ Use responsive images for apartment/gallery photos.
- ✅ Add image dimensions and lazy loading consistently.
- ✅ Avoid using remote Google Fonts if local hosting is preferred for privacy/performance.
- ✅ Review mobile spacing on:
  - ✅ hero
  - ✅ booking form
  - ✅ apartment cards
  - ✅ detail sidebar
  - ✅ contact cards
- ✅ Make decorative hero arrows functional or remove them.
- ✅ Add gallery/lightbox behavior on apartment detail pages.
- ✅ Add Google Maps or static map section per apartment.
- ✅ Add FAQ section if guests repeatedly ask the same questions.

## Phase 9 — Final Content And Photos

This is the last step, after the background systems work.

- Replace generated/temporary images with real apartment photos.
- Prepare 8-12 strong photos per apartment:
  - exterior/building
  - entrance
  - living room
  - bedroom
  - kitchen
  - bathroom
  - terrace/view
  - nearby beach/location
- Write final BG/EN copy:
  - hero text
  - apartment descriptions
  - amenities
  - house rules
  - check-in/check-out details
  - payment notes
  - cancellation notes
  - contact text
- Review every page in both languages.
- Check image alt text.
- Set the final Open Graph/social sharing image.

## Phase 10 — Needs Owner / External Setup

These are not completed yet because they require credentials, account setup, DNS, deployment access, final business decisions, or real property materials from you.

- Verify live Supabase booking insert through the UI, then remove/cancel the test booking.
- Verify live Supabase admin login and admin writes after `bibigrozeva@gmail.com` has an app Auth user/password and `admin_roles = 1`.
- Decide whether to keep local fallback mode or remove browser-storage fallback before production launch.
- Confirm `bibigrozeva@gmail.com` exists in Supabase `Authentication → Users`.
- Confirm [supabase-admin-roles.sql](/Users/biyanagrozeva/Downloads/seastay-bg-full-code/supabase-admin-roles.sql) shows `admin_roles = 1` after running [supabase-verify.sql](/Users/biyanagrozeva/Downloads/seastay-bg-full-code/supabase-verify.sql).
- Replace local `/admin` access gate with Supabase Auth login and server-backed admin role checks.
- Deploy the Supabase Edge Function for Resend booking emails.
- Rotate the Resend API key and add the new key as a Supabase Edge Function secret.
- Choose and verify the production sender email/domain in Resend, for example `bookings@seastay.bg` or `notify@seastay.bg`.
- Decide whether to enable iCal import/export for Booking.com / Airbnb, and provide calendar links if yes.
- Decide production hosting: Lovable publish, Vercel, or another host.
- Configure custom domain `seastay.bg` and DNS.
- Add production environment variables in the chosen host:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
  - `VITE_ADMIN_EMAILS`
- Provide/confirm final legal information:
  - privacy policy details
  - booking terms
  - cancellation policy
  - payment/deposit policy
  - owner/company details if required
- Provide real apartment photos.
- Confirm exact map/location wording for each apartment before public launch.
- Provide/approve final BG/EN copy for apartments, rules, payment notes, cancellation notes and contact text.
- Provide final Open Graph/social sharing image.
- Decide whether to use Google Analytics, Plausible or no analytics provider.
- Run final Lighthouse/mobile/browser QA after production deployment.

## Launch Definition Of Done

The site is ready when a guest can:

- view accurate apartment information;
- see available dates;
- get a correct total price;
- submit a real booking request;
- receive a clear confirmation message;
- contact the owner by phone, email, Viber or WhatsApp;
- use the site comfortably on mobile;
- understand payment, cancellation and house rules;
- share the site with a correct preview image;
- and the owner can confirm, decline and manage bookings without code changes.
