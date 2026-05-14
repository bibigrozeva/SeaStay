# SeaStay.bg Final Finish Checklist

This file lists everything left before the website is finished and ready for real guests. The order matters: do the technical/account setup first, then real content, then final launch checks.

## 1. What I Can Do Next

- Remove or limit browser-storage fallback mode before production, after the live Supabase flow is verified.
- Make `/admin` rely on Supabase Auth as the real production path and keep the local access code only for development if wanted.
- ✅ Wire booking email sending from the app/admin flow.
- Add final real photos into the apartment gallery once you provide them.
- Update all image alt text after the real photos are added.
- Add final BG/EN copy everywhere once you approve the wording.
- Add/adjust the final Open Graph social sharing image.
- Add analytics only if you decide to use Google Analytics, Plausible, or another provider.
- Run final local checks after each change:
  - `npm run test`
  - `npm run lint`
  - `npm run build`

## 2. Final Content Needed

- Real apartment photos for each apartment, ideally 8-12 strong photos per apartment:
  - exterior/building
  - entrance
  - living room
  - bedroom
  - kitchen
  - bathroom
  - terrace/view
  - nearby beach/location
- Final BG/EN hero text.
- Final BG/EN apartment descriptions.
- Final amenities list for each apartment.
- Final house rules.
- Final check-in and check-out details.
- Final payment and bank transfer notes.
- Final cancellation policy.
- Final contact text.
- Final exact map/location wording for each apartment.
- Final legal/business details if required:
  - owner or company name
  - address or registered details if needed
  - privacy policy details
  - booking terms
  - payment/deposit policy
- Final Open Graph/social sharing image.

## 3. What I Need From You Or External Accounts

- ✅ Confirm `bibigrozeva@gmail.com` exists in Supabase `Authentication -> Users`.
- ✅ Confirm [supabase-admin-roles.sql](/Users/biyanagrozeva/Downloads/seastay-bg-full-code/supabase-admin-roles.sql) and [supabase-verify.sql](/Users/biyanagrozeva/Downloads/seastay-bg-full-code/supabase-verify.sql) show admin access for `bibigrozeva@gmail.com`.
- ✅ Test live Supabase admin login with your real email/password.
- ✅ Test one real booking request through the UI, then cancel/remove that test booking.
- ✅ Use the existing Resend API key as accepted by owner; rotating is recommended later but not required for this setup.
- ✅ Add the Resend API key as a Supabase Edge Function secret.
- Choose and verify the sender email/domain in Resend, for example:
  - `bookings@seastay.bg`
  - `notify@seastay.bg`
- ✅ Deploy the Supabase Edge Function for booking emails.
- ✅ Decide production hosting: Vercel.
- ✅ Add Vercel SPA rewrite config for direct route refreshes.
- Configure the custom domain `seastay.bg`.
- Confirm SSL is active after domain setup.
- Add production environment variables in the chosen host:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
  - `VITE_ADMIN_EMAILS`
- Decide analytics:
  - no analytics
  - Plausible
  - Google Analytics
  - another provider
- Later: enable iCal sync for Booking.com/Airbnb.
- Later: provide Booking.com/Airbnb calendar links for iCal sync.

## 4. Final Launch QA

- Review every page in Bulgarian.
- Review every page in English.
- Check booking flow on desktop.
- Check booking flow on mobile.
- Check admin login.
- Check admin booking management:
  - view pending bookings
  - confirm booking
  - decline booking
  - cancel booking
  - close/open dates
  - edit prices/content
- Check phone, email, Viber and WhatsApp links.
- Check social sharing preview.
- Run Lighthouse checks after production deployment:
  - performance
  - accessibility
  - SEO
  - best practices
- Confirm the final launch definition:
  - guests can view accurate apartment information
  - guests can see available dates
  - guests can get a correct total price
  - guests can submit a real booking request
  - guests receive clear confirmation messaging
  - guests can contact the owner easily
  - owner can manage bookings without editing code
