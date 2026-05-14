type BookingEmailPayload = {
  type: "booking-request" | "booking-confirmed" | "booking-declined";
  ownerEmail?: string;
  guestEmail?: string;
  senderEmail?: string;
  apartmentName: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalEur: number;
  phone?: string;
  message?: string;
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const DEFAULT_SENDER_EMAIL = Deno.env.get("SENDER_EMAIL") || "bookings@seastay.bg";
const DEFAULT_OWNER_EMAIL = Deno.env.get("OWNER_EMAIL") || "bibigrozeva@gmail.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const subjects: Record<BookingEmailPayload["type"], string> = {
  "booking-request": "New SeaStay.bg booking request",
  "booking-confirmed": "Your SeaStay.bg booking is confirmed",
  "booking-declined": "SeaStay.bg booking update",
};

const buildText = (payload: BookingEmailPayload) => {
  const lines = [
    subjects[payload.type],
    "",
    `Apartment: ${payload.apartmentName}`,
    `Guest: ${payload.guestName}`,
    `Dates: ${payload.checkIn} - ${payload.checkOut}`,
    `Guests: ${payload.guests}`,
    `Total: ${payload.totalEur} EUR`,
  ];

  if (payload.phone) lines.push(`Phone: ${payload.phone}`);
  if (payload.guestEmail) lines.push(`Email: ${payload.guestEmail}`);
  if (payload.message) lines.push("", payload.message);

  return lines.join("\n");
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (!RESEND_API_KEY) {
    return new Response(JSON.stringify({ error: "Missing RESEND_API_KEY secret" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const payload = (await request.json()) as BookingEmailPayload;
  const to = payload.type === "booking-request"
    ? payload.ownerEmail || DEFAULT_OWNER_EMAIL
    : payload.guestEmail;

  if (!to) {
    return new Response(JSON.stringify({ error: "Missing recipient email" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: payload.senderEmail || DEFAULT_SENDER_EMAIL,
      to,
      subject: subjects[payload.type],
      text: buildText(payload),
    }),
  });

  const data = await response.json();

  return new Response(JSON.stringify(data), {
    status: response.status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
