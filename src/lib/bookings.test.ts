import { beforeEach, describe, expect, it } from "vitest";
import { APARTMENTS } from "@/data/apartments";
import {
  calculateTotalPrice,
  createBookingRequest,
  getNights,
  parseDateInput,
  hasBookingConflict,
  loadStoredBookingRequests,
  toDateInputValue,
  validateBookingDraft,
  type BookingDraft,
} from "./bookings";

const validDraft: BookingDraft = {
  apartment: "pomorie-6-3",
  checkIn: "2026-07-01",
  checkOut: "2026-07-04",
  guests: 2,
  firstName: "Test",
  lastName: "Guest",
  phone: "+359876110160",
  email: "guest@example.com",
  payment: "cash",
  message: "",
};

describe("booking logic", () => {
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

  it("calculates nights from check-in to check-out", () => {
    expect(getNights("2026-07-01", "2026-07-04")).toBe(3);
  });

  it("keeps selected calendar dates in local date format", () => {
    const date = parseDateInput("2026-05-15");

    expect(date).not.toBeNull();
    expect(toDateInputValue(date as Date)).toBe("2026-05-15");
  });

  it("calculates totals across monthly prices", () => {
    const apartment = APARTMENTS[0];

    expect(calculateTotalPrice(apartment, "2026-07-31", "2026-08-02")).toBe(260);
  });

  it("rejects unavailable months", () => {
    const apartment = APARTMENTS[1];

    expect(calculateTotalPrice(apartment, "2026-09-01", "2026-09-04")).toBeNull();
  });

  it("validates required booking fields", () => {
    const result = validateBookingDraft({ ...validDraft, firstName: "", email: "bad-email" });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("First name is required.");
    expect(result.errors).toContain("Please enter a valid email.");
  });

  it("stores a pending booking request", async () => {
    const booking = await createBookingRequest(validDraft);

    expect(booking.status).toBe("pending");
    expect(booking.totalPrice).toBe(420);
    expect(loadStoredBookingRequests()).toHaveLength(1);
  });

  it("detects conflicts with active bookings", async () => {
    const booking = await createBookingRequest(validDraft);

    expect(hasBookingConflict({ apartment: "pomorie-6-3", checkIn: "2026-07-03", checkOut: "2026-07-06" }, [booking])).toBe(true);
    expect(hasBookingConflict({ apartment: "pomorie-6-3", checkIn: "2026-07-04", checkOut: "2026-07-06" }, [booking])).toBe(false);
  });
});
