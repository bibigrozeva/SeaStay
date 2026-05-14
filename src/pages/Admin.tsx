import { FormEvent, useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AmenityKey } from "@/data/apartments";
import {
  addApartmentPhoto,
  getManagedApartment,
  getManagedApartments,
  loadApartmentOverrides,
  moveApartmentPhoto,
  removeApartmentPhoto,
  setApartmentCoverPhoto,
  updateApartmentAmenities,
  updateApartmentDescriptions,
  updateApartmentPrice,
} from "@/lib/apartment-management";
import { closeMonth, loadAvailability, lockDate, openMonth, unlockDate, type AvailabilityState } from "@/lib/availability";
import {
  createBookingRequest,
  loadBookingAudit,
  loadStoredBookingRequests,
  updateBookingStatus,
  type BookingAuditEntry,
  type BookingDraft,
  type BookingRequest,
  type BookingStatus,
} from "@/lib/bookings";
import { getStayDates, toDateInputValue } from "@/lib/date-utils";
import { loadSiteSettings, saveSiteSettings, type SiteSettings } from "@/lib/site-settings";
import { supabase } from "@/lib/supabase";
import { useSeo } from "@/lib/seo";
import {
  addSupabasePhotoUrl,
  checkSupabaseAdmin,
  fetchSupabaseApartments,
  fetchSupabaseAvailability,
  fetchSupabaseBookings,
  fetchSupabaseSettings,
  lockSupabaseDate,
  sendBookingEmail,
  unlockSupabaseDate,
  updateSupabaseApartmentContent,
  updateSupabaseApartmentPrice,
  updateSupabaseBookingStatus,
  updateSupabaseSettings,
} from "@/lib/supabase-data";
import { useLang } from "@/i18n/LanguageContext";
import { CalendarDays, ClipboardList, Image, Lock, Settings, Unlock } from "lucide-react";
import { toast } from "sonner";

const ADMIN_SESSION_KEY = "seastay-admin-unlocked";
const ADMIN_ACCESS_CODE = import.meta.env.VITE_ADMIN_ACCESS_CODE || "seastay-admin";

const months = [
  { value: 5, labelBg: "Май", labelEn: "May" },
  { value: 6, labelBg: "Юни", labelEn: "June" },
  { value: 7, labelBg: "Юли", labelEn: "July" },
  { value: 8, labelBg: "Август", labelEn: "August" },
  { value: 9, labelBg: "Септември", labelEn: "September" },
];

const amenityKeys: AmenityKey[] = ["wifi", "ac", "kitchen", "washer", "terrace", "seaview", "nearSea", "parkingPaid", "parking"];
const getToday = () => toDateInputValue(new Date());

type BookingRowProps = {
  booking: BookingRequest;
  onStatus: (id: string, status: BookingStatus) => void;
};

const BookingRow = ({ booking, onStatus }: BookingRowProps) => {
  const { lang } = useLang();
  const apartment = getManagedApartment(booking.apartment);
  const name = apartment ? (lang === "bg" ? apartment.nameBg : apartment.nameEn) : booking.apartment;

  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-medium text-primary">{booking.firstName} {booking.lastName}</div>
          <div className="text-sm text-muted-foreground">{name}</div>
        </div>
        <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-medium text-primary">{booking.status}</span>
      </div>
      <dl className="mt-3 grid sm:grid-cols-2 gap-2 text-sm">
        <div><dt className="text-muted-foreground">Dates</dt><dd>{booking.checkIn} - {booking.checkOut}</dd></div>
        <div><dt className="text-muted-foreground">Guests</dt><dd>{booking.guests}</dd></div>
        <div><dt className="text-muted-foreground">Contact</dt><dd>{booking.phone} / {booking.email}</dd></div>
        <div><dt className="text-muted-foreground">Total</dt><dd>{booking.totalPrice} €</dd></div>
      </dl>
      {booking.message && <p className="mt-3 text-sm text-foreground/80">{booking.message}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => onStatus(booking.id, "confirmed")} className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground">Confirm</button>
        <button type="button" onClick={() => onStatus(booking.id, "declined")} className="rounded-full border border-border px-4 py-2 text-xs font-medium text-primary">Decline</button>
        <button type="button" onClick={() => onStatus(booking.id, "cancelled")} className="rounded-full border border-destructive/30 px-4 py-2 text-xs font-medium text-destructive">Cancel</button>
      </div>
    </div>
  );
};

const Admin = () => {
  const { lang, t } = useLang();
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(ADMIN_SESSION_KEY) === "true");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("bibigrozeva@gmail.com");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [usingSupabaseAdmin, setUsingSupabaseAdmin] = useState(false);
  const [apartments, setApartments] = useState(() => getManagedApartments());
  const [selectedApartment, setSelectedApartment] = useState(apartments[0].slug);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [selectedMonth, setSelectedMonth] = useState(7);
  const [priceValue, setPriceValue] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [availability, setAvailability] = useState<AvailabilityState>(() => loadAvailability());
  const [bookings, setBookings] = useState<BookingRequest[]>(() => loadStoredBookingRequests());
  const [audit, setAudit] = useState<BookingAuditEntry[]>(() => loadBookingAudit());
  const [settings, setSettings] = useState<SiteSettings>(() => loadSiteSettings());
  const selectedApartmentData = apartments.find((apartment) => apartment.slug === selectedApartment) ?? apartments[0];
  const [descriptionBg, setDescriptionBg] = useState(selectedApartmentData.descriptionBg);
  const [descriptionEn, setDescriptionEn] = useState(selectedApartmentData.descriptionEn);
  const [amenities, setAmenities] = useState<AmenityKey[]>(selectedApartmentData.amenities);
  const [manualBooking, setManualBooking] = useState<BookingDraft>({
    apartment: selectedApartment,
    checkIn: "",
    checkOut: "",
    guests: 2,
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    payment: "cash",
    message: "Manual booking",
  });

  useSeo({
    title: "Admin — SeaStay.bg",
    description: "SeaStay.bg admin panel.",
    path: "/admin",
  });

  const currentBookings = useMemo(() => bookings.filter((booking) => booking.checkOut >= getToday()), [bookings]);
  const pastBookings = useMemo(() => bookings.filter((booking) => booking.checkOut < getToday()), [bookings]);
  const pendingBookings = useMemo(() => bookings.filter((booking) => booking.status === "pending"), [bookings]);
  const overrides = loadApartmentOverrides();
  const photos = overrides.find((override) => override.slug === selectedApartment)?.photos ?? [];
  const selectedDateLocked = availability.lockedDates.some((locked) => locked.apartment === selectedApartment && locked.date === selectedDate);
  const selectedMonthClosed =
    selectedApartmentData?.prices[selectedMonth] === null ||
    availability.closedMonths.some((closed) => closed.apartment === selectedApartment && closed.month === selectedMonth);

  useEffect(() => {
    if (!supabase) return;

    checkSupabaseAdmin().then(async (isAdmin) => {
      if (isAdmin) {
        setUnlocked(true);
        setUsingSupabaseAdmin(true);
        await refresh();
      }
    });
  }, []);

  const refresh = async () => {
    const [remoteApartments, remoteAvailability, remoteBookings, remoteSettings] = await Promise.all([
      fetchSupabaseApartments().catch(() => null),
      fetchSupabaseAvailability().catch(() => null),
      fetchSupabaseBookings().catch(() => null),
      fetchSupabaseSettings().catch(() => null),
    ]);

    setApartments(remoteApartments ?? getManagedApartments());
    setAvailability(remoteAvailability ?? loadAvailability());
    setBookings(remoteBookings ?? loadStoredBookingRequests());
    setAudit(loadBookingAudit());
    setSettings(remoteSettings ?? loadSiteSettings());
  };

  const handleApartmentChange = (slug: string) => {
    const next = apartments.find((apartment) => apartment.slug === slug) ?? getManagedApartment(slug);
    setSelectedApartment(slug);
    setManualBooking((booking) => ({ ...booking, apartment: slug }));
    if (next) {
      setDescriptionBg(next.descriptionBg);
      setDescriptionEn(next.descriptionEn);
      setAmenities(next.amenities);
    }
  };

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault();
    if (code === ADMIN_ACCESS_CODE) {
      localStorage.setItem(ADMIN_SESSION_KEY, "true");
      setUnlocked(true);
      setAuthError("");
      return;
    }

    setAuthError(lang === "bg" ? "Грешен код за достъп." : "Wrong access code.");
  };

  const handleSupabaseLogin = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError("");

    if (!supabase) {
      setAuthError("Supabase is not configured.");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      return;
    }

    const isAdmin = await checkSupabaseAdmin();
    if (!isAdmin) {
      await supabase.auth.signOut();
      setAuthError("This user does not have admin role.");
      return;
    }

    setUnlocked(true);
    setUsingSupabaseAdmin(true);
    await refresh();
  };

  const handleStatus = async (id: string, status: BookingStatus) => {
    const target = bookings.find((booking) => booking.id === id);
    if (usingSupabaseAdmin) {
      await updateSupabaseBookingStatus(id, status);
      if (target && (status === "confirmed" || status === "declined")) {
        const apartment = getManagedApartment(target.apartment);
        await sendBookingEmail({
          type: status === "confirmed" ? "booking-confirmed" : "booking-declined",
          apartmentName: apartment ? (lang === "bg" ? apartment.nameBg : apartment.nameEn) : target.apartment,
          guestName: `${target.firstName} ${target.lastName}`.trim(),
          checkIn: target.checkIn,
          checkOut: target.checkOut,
          guests: target.guests,
          totalEur: target.totalPrice,
          phone: target.phone,
          guestEmail: target.email,
          message: target.message,
        }).catch((error) => console.warn("Booking status email failed", error));
      }
      await refresh();
      return;
    }

    const next = updateBookingStatus(id, status);
    if (target && status === "confirmed") {
      getStayDates(target.checkIn, target.checkOut).forEach((date) => lockDate(target.apartment, date, "booked"));
    }
    if (target && (status === "confirmed" || status === "declined")) {
      const apartment = getManagedApartment(target.apartment);
      await sendBookingEmail({
        type: status === "confirmed" ? "booking-confirmed" : "booking-declined",
        apartmentName: apartment ? (lang === "bg" ? apartment.nameBg : apartment.nameEn) : target.apartment,
        guestName: `${target.firstName} ${target.lastName}`.trim(),
        checkIn: target.checkIn,
        checkOut: target.checkOut,
        guests: target.guests,
        totalEur: target.totalPrice,
        phone: target.phone,
        guestEmail: target.email,
        message: target.message,
      }).catch((error) => console.warn("Booking status email failed", error));
    }
    setBookings(next);
    refresh();
  };

  const handleManualBooking = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const booking = await createBookingRequest(manualBooking);
      updateBookingStatus(booking.id, "confirmed");
      getStayDates(booking.checkIn, booking.checkOut).forEach((date) => lockDate(booking.apartment, date, "booked"));
      setManualBooking({ ...manualBooking, checkIn: "", checkOut: "", firstName: "", lastName: "", phone: "", email: "", message: "Manual booking" });
      refresh();
      toast.success(lang === "bg" ? "Ръчната резервация е добавена." : "Manual booking added.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add booking.");
    }
  };

  const handleLockDate = async () => {
    if (usingSupabaseAdmin) {
      await lockSupabaseDate(selectedApartment, selectedDate);
    } else {
      setAvailability(lockDate(selectedApartment, selectedDate));
    }
    await refresh();
  };

  const handleUnlockDate = async () => {
    if (usingSupabaseAdmin) {
      await unlockSupabaseDate(selectedApartment, selectedDate);
    } else {
      setAvailability(unlockDate(selectedApartment, selectedDate));
    }
    await refresh();
  };

  const handleCloseMonth = async () => {
    if (usingSupabaseAdmin) {
      await updateSupabaseApartmentPrice(selectedApartment, selectedMonth, null);
    } else {
      setAvailability(closeMonth(selectedApartment, selectedMonth));
    }
    await refresh();
  };

  const handleOpenMonth = async () => {
    if (usingSupabaseAdmin) {
      toast.info("Set a monthly price to open this month.");
    } else {
      setAvailability(openMonth(selectedApartment, selectedMonth));
    }
    await refresh();
  };

  const handleSavePrice = async () => {
    const price = priceValue.trim() ? Number(priceValue) : null;
    if (usingSupabaseAdmin) {
      await updateSupabaseApartmentPrice(selectedApartment, selectedMonth, price);
    } else {
      updateApartmentPrice(selectedApartment, selectedMonth, price);
    }
    await refresh();
  };

  const handleAddPhoto = async () => {
    if (usingSupabaseAdmin) {
      await addSupabasePhotoUrl(selectedApartment, photoUrl, photos.length);
    } else {
      addApartmentPhoto(selectedApartment, photoUrl);
    }
    setPhotoUrl("");
    await refresh();
  };

  const handleSaveSettings = async () => {
    if (usingSupabaseAdmin) {
      await updateSupabaseSettings(settings);
    } else {
      saveSiteSettings(settings);
    }
    await refresh();
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-16">
          <form onSubmit={supabase ? handleSupabaseLogin : handleUnlock} className="max-w-md mx-auto bg-card rounded-3xl shadow-card p-10 text-center">
            <Lock className="h-10 w-10 text-gold mx-auto mb-4" />
            <h1 className="font-display text-3xl text-primary mb-2">Admin panel</h1>
            <p className="text-sm text-muted-foreground mb-6">{supabase ? "Supabase admin login" : (lang === "bg" ? "Локален админ достъп." : "Local admin access.")}</p>
            {supabase ? (
              <div className="space-y-3">
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3 text-center" placeholder="Email" />
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3 text-center" placeholder="Password" />
              </div>
            ) : (
              <input type="password" value={code} onChange={(event) => setCode(event.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3 text-center" placeholder={lang === "bg" ? "Код за достъп" : "Access code"} />
            )}
            {authError && <p className="mt-3 text-sm text-destructive">{authError}</p>}
            <button type="submit" className="mt-5 w-full rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90">{lang === "bg" ? "Вход" : "Unlock"}</button>
          </form>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-16">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-block wave-divider mb-4" />
            <h1 className="font-display text-5xl text-primary">Admin panel</h1>
            <p className="mt-2 text-sm text-muted-foreground">{lang === "bg" ? "Локално управление на сайта." : "Local site management."}</p>
          </div>
          <button type="button" onClick={() => void refresh()} className="rounded-full border border-border px-5 py-2 text-sm font-medium text-primary hover:bg-muted">{lang === "bg" ? "Обнови" : "Refresh"}</button>
        </header>

        <div className="grid xl:grid-cols-3 gap-8">
          <section className="rounded-3xl bg-card p-7 shadow-card">
            <div className="flex items-center gap-3 mb-5"><CalendarDays className="h-5 w-5 text-gold" /><h2 className="font-display text-2xl text-primary">{lang === "bg" ? "Календар" : "Calendar"}</h2></div>
            <div className="space-y-5">
              <select value={selectedApartment} onChange={(event) => handleApartmentChange(event.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3">
                {apartments.map((apartment) => <option key={apartment.slug} value={apartment.slug}>{lang === "bg" ? apartment.nameBg : apartment.nameEn}</option>)}
              </select>
              <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={handleLockDate} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground"><Lock className="h-4 w-4" />{lang === "bg" ? "Затвори" : "Close"}</button>
                <button type="button" onClick={handleUnlockDate} className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-4 py-3 text-sm font-medium text-primary"><Unlock className="h-4 w-4" />{lang === "bg" ? "Отвори" : "Open"}</button>
              </div>
              <p className="text-xs text-muted-foreground">{selectedDateLocked ? "Date is closed." : "Date is open."}</p>

              <div className="border-t border-border pt-5 space-y-3">
                <select value={selectedMonth} onChange={(event) => setSelectedMonth(Number(event.target.value))} className="w-full rounded-xl border border-input bg-background px-4 py-3">
                  {months.map((month) => <option key={month.value} value={month.value}>{lang === "bg" ? month.labelBg : month.labelEn}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={handleCloseMonth} className="rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground">{lang === "bg" ? "Затвори месец" : "Close month"}</button>
                  <button type="button" onClick={handleOpenMonth} className="rounded-full border border-border px-4 py-3 text-sm font-medium text-primary">{lang === "bg" ? "Отвори месец" : "Open month"}</button>
                </div>
                <p className="text-xs text-muted-foreground">{selectedMonthClosed ? "Month is closed." : "Month is open."}</p>
              </div>
            </div>
          </section>

          <section className="xl:col-span-2 rounded-3xl bg-card p-7 shadow-card">
            <div className="flex items-center gap-3 mb-5"><ClipboardList className="h-5 w-5 text-gold" /><h2 className="font-display text-2xl text-primary">{lang === "bg" ? "Резервации" : "Bookings"}</h2></div>
            <div className="grid lg:grid-cols-3 gap-4">
              <div><h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">Pending</h3><div className="space-y-3">{pendingBookings.length ? pendingBookings.map((booking) => <BookingRow key={booking.id} booking={booking} onStatus={handleStatus} />) : <p className="rounded-2xl bg-background p-4 text-sm text-muted-foreground">No pending bookings.</p>}</div></div>
              <div><h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">Current</h3><div className="space-y-3">{currentBookings.length ? currentBookings.map((booking) => <BookingRow key={booking.id} booking={booking} onStatus={handleStatus} />) : <p className="rounded-2xl bg-background p-4 text-sm text-muted-foreground">No current bookings.</p>}</div></div>
              <div><h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">Past</h3><div className="space-y-3">{pastBookings.length ? pastBookings.map((booking) => <BookingRow key={booking.id} booking={booking} onStatus={handleStatus} />) : <p className="rounded-2xl bg-background p-4 text-sm text-muted-foreground">No past bookings.</p>}</div></div>
            </div>
          </section>

          <section className="rounded-3xl bg-card p-7 shadow-card">
            <h2 className="font-display text-2xl text-primary mb-5">{lang === "bg" ? "Ръчна резервация" : "Manual booking"}</h2>
            <form onSubmit={handleManualBooking} className="space-y-3">
              <input value={manualBooking.firstName} onChange={(e) => setManualBooking({ ...manualBooking, firstName: e.target.value })} placeholder="First name" className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              <input value={manualBooking.lastName} onChange={(e) => setManualBooking({ ...manualBooking, lastName: e.target.value })} placeholder="Last name" className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              <input value={manualBooking.phone} onChange={(e) => setManualBooking({ ...manualBooking, phone: e.target.value })} placeholder="Phone" className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              <input value={manualBooking.email} onChange={(e) => setManualBooking({ ...manualBooking, email: e.target.value })} placeholder="Email" className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={manualBooking.checkIn} onChange={(e) => setManualBooking({ ...manualBooking, checkIn: e.target.value })} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
                <input type="date" value={manualBooking.checkOut} onChange={(e) => setManualBooking({ ...manualBooking, checkOut: e.target.value })} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              </div>
              <button type="submit" className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Add confirmed booking</button>
            </form>
          </section>

          <section className="xl:col-span-2 rounded-3xl bg-card p-7 shadow-card">
            <div className="flex items-center gap-3 mb-5"><Settings className="h-5 w-5 text-gold" /><h2 className="font-display text-2xl text-primary">{lang === "bg" ? "Апартамент" : "Apartment"}</h2></div>
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-primary">Prices</h3>
                <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                  <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))} className="rounded-xl border border-input bg-background px-3 py-2">{months.map((month) => <option key={month.value} value={month.value}>{lang === "bg" ? month.labelBg : month.labelEn}</option>)}</select>
                  <input value={priceValue} onChange={(e) => setPriceValue(e.target.value)} placeholder="EUR or empty" className="rounded-xl border border-input bg-background px-3 py-2" />
                  <button type="button" onClick={handleSavePrice} className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">Save</button>
                </div>
                <textarea value={descriptionBg} onChange={(e) => setDescriptionBg(e.target.value)} className="min-h-24 w-full rounded-xl border border-input bg-background px-4 py-3" />
                <textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className="min-h-24 w-full rounded-xl border border-input bg-background px-4 py-3" />
                <button type="button" onClick={async () => { updateApartmentDescriptions(selectedApartment, descriptionBg, descriptionEn); if (usingSupabaseAdmin && selectedApartmentData) await updateSupabaseApartmentContent({ ...selectedApartmentData, descriptionBg, descriptionEn, amenities }); await refresh(); }} className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Save descriptions</button>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-primary">Amenities</h3>
                <div className="grid grid-cols-2 gap-2">
                  {amenityKeys.map((key) => (
                    <label key={key} className="flex items-center gap-2 rounded-xl bg-background px-3 py-2 text-sm">
                      <input type="checkbox" checked={amenities.includes(key)} onChange={(e) => setAmenities(e.target.checked ? [...amenities, key] : amenities.filter((item) => item !== key))} />
                      {t.amenities[key]}
                    </label>
                  ))}
                </div>
                <button type="button" onClick={async () => { updateApartmentAmenities(selectedApartment, amenities); if (usingSupabaseAdmin && selectedApartmentData) await updateSupabaseApartmentContent({ ...selectedApartmentData, descriptionBg, descriptionEn, amenities }); await refresh(); }} className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Save amenities</button>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-card p-7 shadow-card">
            <div className="flex items-center gap-3 mb-5"><Image className="h-5 w-5 text-gold" /><h2 className="font-display text-2xl text-primary">Photos</h2></div>
            <div className="flex gap-2">
              <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="Image URL" className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3" />
              <button type="button" onClick={handleAddPhoto} className="rounded-full bg-primary px-4 py-3 text-sm text-primary-foreground">Add</button>
            </div>
            <div className="mt-4 space-y-3">
              {photos.map((photo) => (
                <div key={photo.url} className="rounded-xl bg-background p-3 text-sm">
                  <img src={photo.url} alt="" className="mb-2 h-24 w-full rounded-lg object-cover" />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setApartmentCoverPhoto(selectedApartment, photo.url); refresh(); }} className="rounded-full border border-border px-3 py-1 text-xs">{photo.isCover ? "Cover" : "Set cover"}</button>
                    <button type="button" onClick={() => { moveApartmentPhoto(selectedApartment, photo.url, "up"); refresh(); }} className="rounded-full border border-border px-3 py-1 text-xs">Up</button>
                    <button type="button" onClick={() => { moveApartmentPhoto(selectedApartment, photo.url, "down"); refresh(); }} className="rounded-full border border-border px-3 py-1 text-xs">Down</button>
                    <button type="button" onClick={() => { removeApartmentPhoto(selectedApartment, photo.url); refresh(); }} className="rounded-full border border-destructive/30 px-3 py-1 text-xs text-destructive">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-card p-7 shadow-card">
            <h2 className="font-display text-2xl text-primary mb-5">Contacts</h2>
            <div className="space-y-3">
              <input value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              <input value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className="w-full rounded-xl border border-input bg-background px-4 py-3" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.viberEnabled} onChange={(e) => setSettings({ ...settings, viberEnabled: e.target.checked })} /> Viber enabled</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.whatsappEnabled} onChange={(e) => setSettings({ ...settings, whatsappEnabled: e.target.checked })} /> WhatsApp enabled</label>
              <button type="button" onClick={handleSaveSettings} className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Save contacts</button>
            </div>
          </section>

          <section className="xl:col-span-2 rounded-3xl bg-card p-7 shadow-card">
            <h2 className="font-display text-2xl text-primary mb-5">Audit trail</h2>
            <div className="space-y-2">
              {audit.length ? audit.map((entry) => <div key={entry.id} className="rounded-xl bg-background px-4 py-3 text-sm"><span className="font-medium text-primary">{entry.action}</span> <span className="text-muted-foreground">for {entry.bookingId} at {entry.createdAt}</span></div>) : <p className="rounded-xl bg-background px-4 py-3 text-sm text-muted-foreground">No audit entries yet.</p>}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;
