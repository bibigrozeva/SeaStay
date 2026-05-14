import { beforeEach, describe, expect, it } from "vitest";
import {
  addApartmentPhoto,
  getManagedApartment,
  moveApartmentPhoto,
  setApartmentCoverPhoto,
  updateApartmentDescriptions,
  updateApartmentPrice,
} from "./apartment-management";

describe("apartment management", () => {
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

  it("overrides descriptions and prices", () => {
    updateApartmentDescriptions("pomorie-6-3", "BG override", "EN override");
    updateApartmentPrice("pomorie-6-3", 7, 155);

    const apartment = getManagedApartment("pomorie-6-3");

    expect(apartment?.descriptionBg).toBe("BG override");
    expect(apartment?.descriptionEn).toBe("EN override");
    expect(apartment?.prices[7]).toBe(155);
  });

  it("sets cover photos and changes photo order", () => {
    addApartmentPhoto("pomorie-6-3", "https://example.com/one.jpg");
    addApartmentPhoto("pomorie-6-3", "https://example.com/two.jpg");
    setApartmentCoverPhoto("pomorie-6-3", "https://example.com/two.jpg");
    moveApartmentPhoto("pomorie-6-3", "https://example.com/two.jpg", "up");

    const apartment = getManagedApartment("pomorie-6-3");

    expect(apartment?.cover).toBe("https://example.com/two.jpg");
  });
});
