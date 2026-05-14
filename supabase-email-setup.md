# SeaStay.bg Email Setup

Phase 4 uses Resend through a Supabase Edge Function.

## Resend

- Provider decision: Resend
- Free tier: Resend currently offers a free plan with 3,000 emails/month and 100/day.
- Sender: configure a verified sender/domain before production.

## Secrets

Do not put these in Vite or frontend env files.

Add them as Supabase Edge Function secrets:

```bash
RESEND_API_KEY=your-rotated-resend-key
SENDER_EMAIL=bookings@seastay.bg
OWNER_EMAIL=bibigrozeva@gmail.com
```

Because an API key was pasted into chat, rotate it in Resend before production use.

## Function

Function source:

`supabase/functions/send-booking-email/index.ts`

Deploy after Supabase CLI/project linking is available:

```bash
supabase functions deploy send-booking-email
supabase secrets set RESEND_API_KEY=your-rotated-key SENDER_EMAIL=bookings@seastay.bg OWNER_EMAIL=bibigrozeva@gmail.com
```

Email sending is prepared locally, but not deployed yet.
