import { Apartment, ApartmentSlug } from "@/data/apartments";
import { getManagedApartment } from "@/lib/apartment-management";
import { isDateLocked, isStayAvailable, loadAvailability, type AvailabilityState } from "@/lib/availability";
import { getNights, getStayDates, parseDateInput, rangesOverlap, toDateInputValue } from "@/lib/date-utils";
import { z } from "zod";

export type BookingStatus = "pending" | "confirmed" | "declined" | "cancelled";

export type BookingDraft = {
  apartment: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  payment: string;
  message: string;
};

export type BookingRequest = {
  id: string;
  apartment: ApartmentSlug;
  checkIn: string;
  checkOut: string;
  guests: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  paymentPreference: string;
  message: string;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
};

export type BookingValidationResult = {
  valid: boolean;
  errors: string[];
  nights: number;
  totalPrice: number;
};

export type BookingAuditEntry = {
  id: string;
  bookingId: string;
  action: string;
  createdAt: string;
};

const STORAGE_KEY = "seastay-booking-requests";
const AUDIT_STORAGE_KEY = "seastay-booking-audit";
const ACTIVE_STATUSES: BookingStatus[] = ["pending", "confirmed"];

export { getNights, getStayDates, parseDateInput, rangesOverlap, toDateInputValue } from "@/lib/date-utils";

export const bookingDraftSchema = z.object({
  apartment: z.string().min(1, "Please choose a valid apartment."),
  checkIn: z.string().min(1, "Please choose check-in and check-out dates."),
  checkOut: z.string().min(1, "Please choose check-in and check-out dates."),
  guests: z.number().int().min(1, "Guest count must be at least 1."),
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  phone: z.string().trim().min(1, "Phone is required."),
  email: z.string().trim().min(1, "Email is required.").email("Please enter a valid email."),
  payment: z.string().trim().min(1, "Please choose a payment preference."),
  message: z.string(),
});

export const calculateTotalPrice = (apartment: Apartment, checkIn: string, checkOut: string, availability: AvailabilityState = loadAvailability()) => {
  return getStayDates(checkIn, checkOut).reduce<number | null>((total, date) => {
    if (total === null) return null;
    const month = Number(date.slice(5, 7));
    const nightlyPrice = apartment.prices[month];
    if (nightlyPrice === null || nightlyPrice === undefined || isDateLocked(apartment, date, availability)) return null;
    return total + nightlyPrice;
  }, 0);
};

export const loadStoredBookingRequests = (): BookingRequest[] => {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveStoredBookingRequests = (requests: BookingRequest[]) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
};

export const loadBookingAudit = (): BookingAuditEntry[] => {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const createId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`);

const addAuditEntry = (bookingId: string, action: string) => {
  const entry: BookingAuditEntry = {
    id: createId(),
    bookingId,
    action,
    createdAt: new Date().toISOString(),
  };
  window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify([entry, ...loadBookingAudit()]));
  return entry;
};

export const hasBookingConflict = (draft: Pick<BookingDraft, "apartment" | "checkIn" | "checkOut">, bookings: BookingRequest[]) => {
  return bookings.some((booking) => {
    if (booking.apartment !== draft.apartment) return false;
    if (!ACTIVE_STATUSES.includes(booking.status)) return false;
    return rangesOverlap(draft.checkIn, draft.checkOut, booking.checkIn, booking.checkOut);
  });
};

export const validateBookingDraft = (draft: BookingDraft, existingBookings: BookingRequest[] = [], availability: AvailabilityState = loadAvailability()): BookingValidationResult => {
  const errors: string[] = [];
  const schemaResult = bookingDraftSchema.safeParse(draft);
  const apartment = getManagedApartment(draft.apartment);
  const nights = getNights(draft.checkIn, draft.checkOut);
  const totalPrice = apartment ? calculateTotalPrice(apartment, draft.checkIn, draft.checkOut, availability) : null;

  if (!schemaResult.success) {
    schemaResult.error.issues.forEach((issue) => {
      if (!errors.includes(issue.message)) errors.push(issue.message);
    });
  }

  if (draft.apartment && !apartment) errors.push("Please choose a valid apartment.");
  if (draft.checkIn && draft.checkOut && nights <= 0) errors.push("Check-out must be after check-in.");
  if (apartment && nights > 0 && nights < apartment.minNights) errors.push(`Minimum stay is ${apartment.minNights} nights.`);
  if (apartment && draft.guests > apartment.capacity) errors.push(`Maximum guests for this apartment is ${apartment.capacity}.`);
  if (apartment && nights > 0 && totalPrice === null) errors.push("Selected dates include unavailable nights.");
  if (apartment && nights > 0 && !isStayAvailable(apartment, draft.checkIn, draft.checkOut, existingBookings, availability)) {
    errors.push("Selected dates are not available.");
  }
  if (apartment && hasBookingConflict(draft, existingBookings)) errors.push("Selected dates already have a pending or confirmed request.");

  return {
    valid: errors.length === 0,
    errors,
    nights,
    totalPrice: totalPrice ?? 0,
  };
};

export const createBookingRequest = async (draft: BookingDraft): Promise<BookingRequest> => {
  const existingBookings = loadStoredBookingRequests();
  const validation = validateBookingDraft(draft, existingBookings);
  const apartment = getManagedApartment(draft.apartment);

  if (!validation.valid || !apartment) {
    throw new Error(validation.errors[0] || "Booking request is not valid.");
  }

  const booking: BookingRequest = {
    id: createId(),
    apartment: apartment.slug,
    checkIn: draft.checkIn,
    checkOut: draft.checkOut,
    guests: draft.guests,
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    phone: draft.phone.trim(),
    email: draft.email.trim(),
    paymentPreference: draft.payment,
    message: draft.message.trim(),
    totalPrice: validation.totalPrice,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  saveStoredBookingRequests([booking, ...existingBookings]);
  addAuditEntry(booking.id, "created");
  return booking;
};

export const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
  const bookings = loadStoredBookingRequests();
  const next = bookings.map((booking) => (booking.id === bookingId ? { ...booking, status } : booking));
  saveStoredBookingRequests(next);
  addAuditEntry(bookingId, `status:${status}`);
  return next;
};
