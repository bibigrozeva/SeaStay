import { beforeEach, describe, expect, it } from "vitest";
import { loadAnalyticsEvents, trackEvent } from "./analytics";

describe("analytics events", () => {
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

  it("stores tracked contact and booking events", () => {
    trackEvent("phone_click", { source: "contact" });
    trackEvent("booking_submit", { apartment: "pomorie-6-3", total: 420 });

    const events = loadAnalyticsEvents();

    expect(events).toHaveLength(2);
    expect(events[0].name).toBe("booking_submit");
    expect(events[1].name).toBe("phone_click");
  });
});
