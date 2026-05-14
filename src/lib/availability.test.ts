import { beforeEach, describe, expect, it } from "vitest";
import { APARTMENTS } from "@/data/apartments";
import { closeMonth, isDateUnavailable, isStayAvailable, loadAvailability, lockDate, openMonth, unlockDate } from "./availability";
import type { BookingRequest } from "./bookings";

const apartment = APARTMENTS[0];

const booking: BookingRequest = {
  id: "booking-1",
  apartment: "pomorie-6-3",
  checkIn: "2026-07-10",
  checkOut: "2026-07-13",
  guests: 2,
  firstName: "Test",
  lastName: "Guest",
  phone: "+359876110160",
  email: "guest@example.com",
  paymentPreference: "cash",
  message: "",
  totalPrice: 420,
  status: "pending",
  createdAt: "2026-05-13T00:00:00.000Z",
};

describe("availability logic", () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
        clear: () => storage.clear(),
      },
    });
  });

  it("locks and unlocks individual dates", () => {
    lockDate("pomorie-6-3", "2026-07-05");

    expect(isDateUnavailable(apartment, "2026-07-05", [], loadAvailability())).toBe(true);

    unlockDate("pomorie-6-3", "2026-07-05");

    expect(isDateUnavailable(apartment, "2026-07-05", [], loadAvailability())).toBe(false);
  });

  it("closes and opens months", () => {
    closeMonth("pomorie-6-3", 7);

    expect(isDateUnavailable(apartment, "2026-07-05", [], loadAvailability())).toBe(true);

    openMonth("pomorie-6-3", 7);

    expect(isDateUnavailable(apartment, "2026-07-05", [], loadAvailability())).toBe(false);
  });

  it("treats pending booking nights as unavailable", () => {
    expect(isDateUnavailable(apartment, "2026-07-11", [booking], loadAvailability())).toBe(true);
    expect(isDateUnavailable(apartment, "2026-07-13", [booking], loadAvailability())).toBe(false);
  });

  it("checks whole stays against locked dates", () => {
    lockDate("pomorie-6-3", "2026-07-06");

    expect(isStayAvailable(apartment, "2026-07-05", "2026-07-08", [], loadAvailability())).toBe(false);
    expect(isStayAvailable(apartment, "2026-07-07", "2026-07-09", [], loadAvailability())).toBe(true);
  });
});
