import { APARTMENTS, Apartment, ApartmentSlug, AmenityKey } from "@/data/apartments";
import { mergeApartmentOverride } from "@/lib/apartment-management";
import { AvailabilityState, LockReason } from "@/lib/availability";
import { BookingDraft, BookingRequest, BookingStatus, calculateTotalPrice, validateBookingDraft } from "@/lib/bookings";
import { getStayDates } from "@/lib/date-utils";
import { defaultSiteSettings, SiteSettings } from "@/lib/site-settings";
import { supabase, supabaseUrl } from "@/lib/supabase";

type ApartmentRow = {
  id: string;
  slug: ApartmentSlug;
  name_bg: string;
  name_en: string;
  city_bg: string;
  city_en: string;
  description_bg: string;
  description_en: string;
  capacity: number;
  min_nights: number;
  bedrooms_bg: string | null;
  bedrooms_en: string | null;
  amenities: AmenityKey[];
  cover_url: string | null;
  apartment_prices?: { month: number; price_eur: number | null }[];
  apartment_photos?: { url: string; position: number; is_cover: boolean }[];
};

type BookingRow = {
  id: string;
  apartments?: { slug: ApartmentSlug } | null;
  apartment_id: string;
  check_in: string;
  check_out: string;
  guests: number;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  payment_method: string | null;
  message: string | null;
  total_eur: number;
  status: BookingStatus;
  created_at: string;
};

type LockedDateRow = {
  date: string;
  reason: LockReason;
  apartments: { slug: ApartmentSlug } | null;
};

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

const fallbackApartment = (slug: string) => APARTMENTS.find((apartment) => apartment.slug === slug);

const mapApartment = (row: ApartmentRow): Apartment => {
  const fallback = fallbackApartment(row.slug);
  const prices = Object.fromEntries((row.apartment_prices ?? []).map((price) => [price.month, price.price_eur])) as Record<number, number | null>;
  const coverPhoto = (row.apartment_photos ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .find((photo) => photo.is_cover);

  return {
    slug: row.slug,
    nameBg: row.name_bg,
    nameEn: row.name_en,
    cityBg: row.city_bg,
    cityEn: row.city_en,
    cover: coverPhoto?.url ?? row.cover_url ?? fallback?.cover ?? "",
    capacity: row.capacity,
    minNights: row.min_nights,
    bedroomsBg: row.bedrooms_bg ?? fallback?.bedroomsBg ?? "",
    bedroomsEn: row.bedrooms_en ?? fallback?.bedroomsEn ?? "",
    descriptionBg: row.description_bg,
    descriptionEn: row.description_en,
    amenities: row.amenities ?? fallback?.amenities ?? [],
    prices: { ...(fallback?.prices ?? {}), ...prices },
  };
};

const mapBooking = (row: BookingRow): BookingRequest => ({
  id: row.id,
  apartment: row.apartments?.slug ?? "pomorie-6-3",
  checkIn: row.check_in,
  checkOut: row.check_out,
  guests: row.guests,
  firstName: row.first_name,
  lastName: row.last_name,
  phone: row.phone,
  email: row.email,
  paymentPreference: row.payment_method ?? "",
  message: row.message ?? "",
  totalPrice: row.total_eur,
  status: row.status,
  createdAt: row.created_at,
});

export const fetchSupabaseApartments = async () => {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("apartments")
    .select("*, apartment_prices(month, price_eur), apartment_photos(url, position, is_cover)")
    .order("slug", { ascending: true });

  if (error) throw error;
  return (data as ApartmentRow[]).map(mapApartment);
};

export const fetchSupabaseApartment = async (slug: string) => {
  const apartments = await fetchSupabaseApartments();
  return apartments?.find((apartment) => apartment.slug === slug);
};

export const fetchSupabaseSettings = async (): Promise<SiteSettings | null> => {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("site_settings")
    .select("phone,email,viber_enabled,whatsapp_enabled")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return defaultSiteSettings;

  return {
    phone: data.phone,
    email: data.email,
    viberEnabled: data.viber_enabled,
    whatsappEnabled: data.whatsapp_enabled,
  };
};

export const fetchSupabaseAvailability = async (): Promise<AvailabilityState | null> => {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("apartment_locked_dates")
    .select("date,reason,apartments(slug)")
    .order("date", { ascending: true });

  if (error) throw error;

  return {
    lockedDates: ((data ?? []) as LockedDateRow[]).filter((row) => row.apartments).map((row) => ({
      apartment: row.apartments!.slug,
      date: row.date,
      reason: row.reason,
    })),
    closedMonths: [],
  };
};

export const createSupabaseBookingRequest = async (draft: BookingDraft) => {
  if (!supabase) throw new Error("Supabase is not configured.");

  const apartments = await fetchSupabaseApartments();
  const availability = await fetchSupabaseAvailability();
  const apartment = apartments?.find((item) => item.slug === draft.apartment);
  if (!apartment || !availability) throw new Error("Unable to load booking data.");

  const validation = validateBookingDraft(draft, [], availability);
  if (!validation.valid) throw new Error(validation.errors[0]);

  const totalPrice = calculateTotalPrice(apartment, draft.checkIn, draft.checkOut, availability);
  if (totalPrice === null) throw new Error("Selected dates include unavailable nights.");

  const { data: apartmentRow, error: apartmentError } = await supabase
    .from("apartments")
    .select("id")
    .eq("slug", draft.apartment)
    .single();

  if (apartmentError) throw apartmentError;

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      apartment_id: apartmentRow.id,
      check_in: draft.checkIn,
      check_out: draft.checkOut,
      guests: draft.guests,
      first_name: draft.firstName.trim(),
      last_name: draft.lastName.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      payment_method: draft.payment,
      message: draft.message.trim(),
      total_eur: totalPrice,
      status: "pending",
    })
    .select("*, apartments(slug)")
    .single();

  if (error) throw error;
  return mapBooking(data as BookingRow);
};

export const sendBookingEmail = async (payload: BookingEmailPayload) => {
  if (!supabaseUrl) return null;

  const response = await fetch(`${supabaseUrl}/functions/v1/send-booking-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data?.error || data?.message || "Unable to send booking email.");
  return data;
};

export const checkSupabaseAdmin = async () => {
  if (!supabase) return false;
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return false;

  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", sessionData.session.user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (error) return false;
  return data?.role === "admin";
};

export const fetchSupabaseBookings = async () => {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("bookings")
    .select("*, apartments(slug)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as BookingRow[]).map(mapBooking);
};

export const updateSupabaseBookingStatus = async (bookingId: string, status: BookingStatus) => {
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", bookingId)
    .select("*, apartments(slug)")
    .single();

  if (error) throw error;

  await supabase.from("booking_audit").insert({ booking_id: bookingId, action: `status:${status}` });

  if (status === "confirmed") {
    const booking = mapBooking(data as BookingRow);
    const { data: apartmentRow, error: apartmentError } = await supabase
      .from("apartments")
      .select("id")
      .eq("slug", booking.apartment)
      .single();

    if (apartmentError) throw apartmentError;

    const locks = getStayDates(booking.checkIn, booking.checkOut).map((date) => ({
      apartment_id: apartmentRow.id,
      date,
      reason: "booked",
    }));

    if (locks.length) {
      const { error: lockError } = await supabase.from("apartment_locked_dates").upsert(locks, { onConflict: "apartment_id,date" });
      if (lockError) throw lockError;
    }
  }

  return mapBooking(data as BookingRow);
};

export const lockSupabaseDate = async (slug: string, date: string, reason: LockReason = "manual_lock") => {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: apartment, error: apartmentError } = await supabase.from("apartments").select("id").eq("slug", slug).single();
  if (apartmentError) throw apartmentError;
  const { error } = await supabase.from("apartment_locked_dates").upsert({ apartment_id: apartment.id, date, reason }, { onConflict: "apartment_id,date" });
  if (error) throw error;
};

export const unlockSupabaseDate = async (slug: string, date: string) => {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: apartment, error: apartmentError } = await supabase.from("apartments").select("id").eq("slug", slug).single();
  if (apartmentError) throw apartmentError;
  const { error } = await supabase.from("apartment_locked_dates").delete().eq("apartment_id", apartment.id).eq("date", date);
  if (error) throw error;
};

export const updateSupabaseApartmentPrice = async (slug: string, month: number, price: number | null) => {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: apartment, error: apartmentError } = await supabase.from("apartments").select("id").eq("slug", slug).single();
  if (apartmentError) throw apartmentError;
  const { error } = await supabase.from("apartment_prices").upsert({ apartment_id: apartment.id, month, price_eur: price }, { onConflict: "apartment_id,month" });
  if (error) throw error;
};

export const updateSupabaseApartmentContent = async (apartment: Apartment) => {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("apartments")
    .update({
      description_bg: apartment.descriptionBg,
      description_en: apartment.descriptionEn,
      amenities: apartment.amenities,
    })
    .eq("slug", apartment.slug);
  if (error) throw error;
};

export const updateSupabaseSettings = async (settings: SiteSettings) => {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("site_settings")
    .upsert({
      id: 1,
      phone: settings.phone,
      email: settings.email,
      viber_enabled: settings.viberEnabled,
      whatsapp_enabled: settings.whatsappEnabled,
    });
  if (error) throw error;
};

export const addSupabasePhotoUrl = async (slug: string, url: string, position = 0) => {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: apartment, error: apartmentError } = await supabase.from("apartments").select("id").eq("slug", slug).single();
  if (apartmentError) throw apartmentError;
  const { error } = await supabase.from("apartment_photos").insert({ apartment_id: apartment.id, url, position, is_cover: position === 0 });
  if (error) throw error;
};

export const getApartmentsWithLocalOverrides = (apartments: Apartment[]) =>
  apartments.map((apartment) => mergeApartmentOverride(apartment));
