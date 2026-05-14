import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Calendar } from "@/components/ui/calendar";
import { trackEvent } from "@/lib/analytics";
import { getManagedApartment, getManagedApartments } from "@/lib/apartment-management";
import { isDateUnavailable, loadAvailability, type AvailabilityState } from "@/lib/availability";
import { createBookingRequest, loadStoredBookingRequests, validateBookingDraft, type BookingDraft, type BookingRequest } from "@/lib/bookings";
import { parseDateInput, toDateInputValue } from "@/lib/date-utils";
import { breadcrumbSchema, useSeo } from "@/lib/seo";
import { createSupabaseBookingRequest, fetchSupabaseApartments, fetchSupabaseAvailability, sendBookingEmail } from "@/lib/supabase-data";
import { useLang } from "@/i18n/LanguageContext";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";

const Booking = () => {
  const { lang, t } = useLang();
  const [params] = useSearchParams();
  const [apartments, setApartments] = useState(() => getManagedApartments());
  const [showTwoMonths, setShowTwoMonths] = useState(() => (typeof window === "undefined" ? true : window.matchMedia("(min-width: 768px)").matches));
  const initialApt = params.get("apartment") || apartments[0].slug;

  const [form, setForm] = useState<BookingDraft>({
    apartment: initialApt,
    checkIn: "",
    checkOut: "",
    guests: 2,
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    payment: "cash",
    message: "",
  });
  const [existingBookings, setExistingBookings] = useState<BookingRequest[]>(() => loadStoredBookingRequests());
  const [availability, setAvailability] = useState<AvailabilityState>(() => loadAvailability());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useSeo({
    title: "Резервация — SeaStay.bg",
    description: "Изпратете заявка за резервация за апартамент SeaStay.bg в Поморие или Бургас.",
    path: "/booking",
    structuredData: breadcrumbSchema([
      { name: "SeaStay.bg", path: "/" },
      { name: lang === "bg" ? "Резервация" : "Booking", path: "/booking" },
    ]),
  });

  useEffect(() => {
    fetchSupabaseApartments()
      .then((data) => data && setApartments(data))
      .catch(() => setApartments(getManagedApartments()));
    fetchSupabaseAvailability()
      .then((data) => data && setAvailability(data))
      .catch(() => setAvailability(loadAvailability()));
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const syncMonths = () => setShowTwoMonths(query.matches);
    syncMonths();
    query.addEventListener("change", syncMonths);
    return () => query.removeEventListener("change", syncMonths);
  }, []);

  const apt = apartments.find((apartment) => apartment.slug === form.apartment) ?? getManagedApartment(form.apartment);

  const selectedRange: DateRange | undefined = {
    from: parseDateInput(form.checkIn) ?? undefined,
    to: parseDateInput(form.checkOut) ?? undefined,
  };

  const validation = useMemo(() => validateBookingDraft(form, existingBookings, availability), [form, existingBookings, availability]);
  const nights = validation.nights;
  const total = validation.totalPrice;

  // Sept lock for Apartment George
  const isClosedMonth = useMemo(() => {
    if (!apt || !form.checkIn) return false;
    const month = new Date(form.checkIn).getMonth() + 1;
    return apt.prices[month] === null;
  }, [apt, form.checkIn]);

  const minNightsError = nights > 0 && nights < 3;
  const shouldShowErrors = hasTriedSubmit || Boolean(form.checkIn || form.checkOut);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasTriedSubmit(true);
    setSubmitError("");

    if (!validation.valid) {
      setSubmitError(validation.errors[0]);
      return;
    }

    setIsSubmitting(true);

    try {
      const booking = await createSupabaseBookingRequest(form).catch(() => createBookingRequest(form));
      const apartmentName = apt ? (lang === "bg" ? apt.nameBg : apt.nameEn) : form.apartment;
      await sendBookingEmail({
        type: "booking-request",
        apartmentName,
        guestName: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: form.guests,
        totalEur: booking.totalPrice,
        phone: form.phone,
        guestEmail: form.email,
        message: form.message,
      }).catch((error) => console.warn("Booking email failed", error));
      trackEvent("booking_submit", {
        apartment: form.apartment,
        nights,
        total,
        bookingId: booking.id,
      });
      setExistingBookings(loadStoredBookingRequests());
      setAvailability(loadAvailability());
      toast.success(t.booking.success);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to send booking request.";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const update = <K extends keyof BookingDraft>(k: K, v: BookingDraft[K]) => {
    setSubmitError("");
    setForm((f) => ({ ...f, [k]: v }));
  };

  const updateRange = (range: DateRange | undefined) => {
    setSubmitError("");
    setForm((f) => ({
      ...f,
      checkIn: range?.from ? toDateInputValue(range.from) : "",
      checkOut: range?.to ? toDateInputValue(range.to) : "",
    }));
  };

  const isCalendarDateDisabled = (date: Date) => {
    if (!apt) return false;
    return isDateUnavailable(apt, toDateInputValue(date), existingBookings, availability);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-12 md:py-16">
        <header className="text-center mb-10 max-w-2xl mx-auto">
          <span className="inline-block wave-divider mb-4" />
          <h1 className="font-display text-4xl md:text-5xl text-primary">{t.booking.title}</h1>
          <p className="text-muted-foreground mt-3">{t.booking.subtitle}</p>
        </header>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="lg:col-span-2 bg-card rounded-2xl shadow-card p-5 sm:p-8 space-y-5">
            <div>
              <label className="text-sm font-medium text-primary mb-1 block">{t.booking.apartment}</label>
              <select
                value={form.apartment}
                onChange={(e) => update("apartment", e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-4 py-3"
              >
                {apartments.map((a) => (
                  <option key={a.slug} value={a.slug}>{lang === "bg" ? a.nameBg : a.nameEn}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-primary mb-2 block">
                {t.booking.checkIn} / {t.booking.checkOut}
              </label>
              <div className="rounded-2xl border border-input bg-background p-2">
                <Calendar
                  mode="range"
                  selected={selectedRange}
                  onSelect={updateRange}
                  numberOfMonths={showTwoMonths ? 2 : 1}
                  disabled={isCalendarDateDisabled}
                  className="mx-auto"
                />
              </div>
              <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-muted/60 px-4 py-3">
                  <span className="text-muted-foreground">{t.booking.checkIn}: </span>
                  <span className="font-medium text-primary">{form.checkIn || "—"}</span>
                </div>
                <div className="rounded-xl bg-muted/60 px-4 py-3">
                  <span className="text-muted-foreground">{t.booking.checkOut}: </span>
                  <span className="font-medium text-primary">{form.checkOut || "—"}</span>
                </div>
              </div>
            </div>

            {minNightsError && <p className="text-sm text-destructive">{t.booking.minNightsError}</p>}
            {isClosedMonth && <p className="text-sm text-destructive">{t.booking.datesUnavailable}</p>}
            {shouldShowErrors && validation.errors.length > 0 && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                <p>{submitError || validation.errors[0]}</p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-primary mb-1 block">{t.booking.guests}</label>
              <input type="number" min={1} max={4} value={form.guests} onChange={(e) => update("guests", Number(e.target.value))} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-primary mb-1 block">{t.booking.firstName}</label>
                <input value={form.firstName} onChange={(e) => update("firstName", e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              </div>
              <div>
                <label className="text-sm font-medium text-primary mb-1 block">{t.booking.lastName}</label>
                <input value={form.lastName} onChange={(e) => update("lastName", e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-primary mb-1 block">{t.booking.phone}</label>
                <input value={form.phone} onChange={(e) => update("phone", e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              </div>
              <div>
                <label className="text-sm font-medium text-primary mb-1 block">{t.booking.email}</label>
                <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-primary mb-1 block">{t.booking.payment}</label>
              <div className="flex gap-3">
                <label className="flex-1 flex items-center gap-2 rounded-xl border border-input px-4 py-3 cursor-pointer">
                  <input type="radio" name="payment" value="cash" checked={form.payment === "cash"} onChange={(e) => update("payment", e.target.value)} />
                  {t.booking.cash}
                </label>
                <label className="flex-1 flex items-center gap-2 rounded-xl border border-input px-4 py-3 cursor-pointer">
                  <input type="radio" name="payment" value="bank" checked={form.payment === "bank"} onChange={(e) => update("payment", e.target.value)} />
                  {t.booking.bank}
                </label>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-primary mb-1 block">{t.booking.message}</label>
              <textarea rows={4} value={form.message} onChange={(e) => update("message", e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
            </div>
          </div>

          <aside className="bg-card rounded-2xl shadow-card p-5 sm:p-7 h-fit lg:sticky lg:top-28">
            <h3 className="font-display text-2xl text-primary mb-4">{apt && (lang === "bg" ? apt.nameBg : apt.nameEn)}</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">{t.booking.checkIn}</dt><dd>{form.checkIn || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">{t.booking.checkOut}</dt><dd>{form.checkOut || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">{t.booking.nights}</dt><dd>{nights}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">{t.booking.guests}</dt><dd>{form.guests}</dd></div>
            </dl>
            <div className="my-4 h-px bg-border" />
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">{t.booking.total}</span>
              <span className="font-display text-3xl text-gold">{total} €</span>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 w-full bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 rounded-full font-medium transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (lang === "bg" ? "Изпращане..." : "Sending...") : t.booking.submit}
            </button>
            <p className="text-xs text-muted-foreground mt-3 text-center">{t.rules.confirmation}</p>
            <p className="text-xs text-muted-foreground mt-3 text-center leading-relaxed">
              {lang === "bg" ? "С изпращането приемате правилата за резервация и обработката на данните за тази заявка." : "By submitting, you accept the booking terms and data processing for this request."}{" "}
              <Link to="/legal" className="text-gold hover:underline">
                {lang === "bg" ? "Вижте условията" : "View terms"}
              </Link>
            </p>
          </aside>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default Booking;
