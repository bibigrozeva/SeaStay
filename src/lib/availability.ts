import { Apartment, ApartmentSlug } from "@/data/apartments";
import { getManagedApartment } from "@/lib/apartment-management";
import { getStayDates } from "@/lib/date-utils";
import type { BookingRequest, BookingStatus } from "@/lib/bookings";

export type LockReason = "manual_lock" | "booked" | "month_closed";

export type LockedDate = {
  apartment: ApartmentSlug;
  date: string;
  reason: LockReason;
};

export type ClosedMonth = {
  apartment: ApartmentSlug;
  month: number;
};

export type AvailabilityState = {
  lockedDates: LockedDate[];
  closedMonths: ClosedMonth[];
};

const STORAGE_KEY = "seastay-availability";
const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ["pending", "confirmed"];

const emptyAvailability: AvailabilityState = {
  lockedDates: [],
  closedMonths: [],
};

const isApartmentSlug = (value: string): value is ApartmentSlug => Boolean(getManagedApartment(value));

export const loadAvailability = (): AvailabilityState => {
  if (typeof window === "undefined") return emptyAvailability;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return emptyAvailability;
    const parsed = JSON.parse(stored);
    return {
      lockedDates: Array.isArray(parsed.lockedDates) ? parsed.lockedDates : [],
      closedMonths: Array.isArray(parsed.closedMonths) ? parsed.closedMonths : [],
    };
  } catch {
    return emptyAvailability;
  }
};

const saveAvailability = (state: AvailabilityState) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const isMonthClosed = (apartment: Apartment, month: number, availability = loadAvailability()) => {
  if (apartment.prices[month] === null) return true;
  return availability.closedMonths.some((closed) => closed.apartment === apartment.slug && closed.month === month);
};

export const isDateLocked = (apartment: Apartment, date: string, availability = loadAvailability()) => {
  const month = Number(date.slice(5, 7));
  if (isMonthClosed(apartment, month, availability)) return true;
  return availability.lockedDates.some((locked) => locked.apartment === apartment.slug && locked.date === date);
};

export const isDateBooked = (apartment: Apartment, date: string, bookings: BookingRequest[]) => {
  return bookings.some((booking) => {
    if (booking.apartment !== apartment.slug) return false;
    if (!ACTIVE_BOOKING_STATUSES.includes(booking.status)) return false;
    return getStayDates(booking.checkIn, booking.checkOut).includes(date);
  });
};

export const isDateUnavailable = (apartment: Apartment, date: string, bookings: BookingRequest[] = [], availability = loadAvailability()) => {
  return isDateLocked(apartment, date, availability) || isDateBooked(apartment, date, bookings);
};

export const isStayAvailable = (apartment: Apartment, checkIn: string, checkOut: string, bookings: BookingRequest[] = [], availability = loadAvailability()) => {
  return getStayDates(checkIn, checkOut).every((date) => !isDateUnavailable(apartment, date, bookings, availability));
};

export const lockDate = (apartment: string, date: string, reason: LockReason = "manual_lock") => {
  if (!isApartmentSlug(apartment) || !date) return loadAvailability();

  const state = loadAvailability();
  const withoutDuplicate = state.lockedDates.filter((locked) => !(locked.apartment === apartment && locked.date === date));
  const next = {
    ...state,
    lockedDates: [...withoutDuplicate, { apartment, date, reason }].sort((a, b) => a.date.localeCompare(b.date)),
  };
  saveAvailability(next);
  return next;
};

export const unlockDate = (apartment: string, date: string) => {
  if (!isApartmentSlug(apartment) || !date) return loadAvailability();

  const state = loadAvailability();
  const next = {
    ...state,
    lockedDates: state.lockedDates.filter((locked) => !(locked.apartment === apartment && locked.date === date)),
  };
  saveAvailability(next);
  return next;
};

export const closeMonth = (apartment: string, month: number) => {
  if (!isApartmentSlug(apartment) || month < 1 || month > 12) return loadAvailability();

  const state = loadAvailability();
  const alreadyClosed = state.closedMonths.some((closed) => closed.apartment === apartment && closed.month === month);
  if (alreadyClosed) return state;

  const next = {
    ...state,
    closedMonths: [...state.closedMonths, { apartment, month }].sort((a, b) => a.month - b.month),
  };
  saveAvailability(next);
  return next;
};

export const openMonth = (apartment: string, month: number) => {
  if (!isApartmentSlug(apartment) || month < 1 || month > 12) return loadAvailability();

  const state = loadAvailability();
  const next = {
    ...state,
    closedMonths: state.closedMonths.filter((closed) => !(closed.apartment === apartment && closed.month === month)),
  };
  saveAvailability(next);
  return next;
};
