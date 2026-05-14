export type AnalyticsEventName =
  | "phone_click"
  | "email_click"
  | "viber_click"
  | "whatsapp_click"
  | "booking_submit";

export type AnalyticsEvent = {
  id: string;
  name: AnalyticsEventName;
  createdAt: string;
  metadata?: Record<string, string | number | boolean | null>;
};

const STORAGE_KEY = "seastay-analytics-events";

const createId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`);

export const loadAnalyticsEvents = (): AnalyticsEvent[] => {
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

export const trackEvent = (name: AnalyticsEventName, metadata?: AnalyticsEvent["metadata"]) => {
  if (typeof window === "undefined") return null;

  const event: AnalyticsEvent = {
    id: createId(),
    name,
    metadata,
    createdAt: new Date().toISOString(),
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([event, ...loadAnalyticsEvents()]));
  return event;
};
