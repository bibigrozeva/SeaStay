export type SiteSettings = {
  phone: string;
  email: string;
  viberEnabled: boolean;
  whatsappEnabled: boolean;
};

const STORAGE_KEY = "seastay-site-settings";

export const defaultSiteSettings: SiteSettings = {
  phone: "+359876110160",
  email: "bibigrozeva@gmail.com",
  viberEnabled: true,
  whatsappEnabled: true,
};

export const loadSiteSettings = (): SiteSettings => {
  if (typeof window === "undefined") return defaultSiteSettings;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultSiteSettings;
    return { ...defaultSiteSettings, ...JSON.parse(stored) };
  } catch {
    return defaultSiteSettings;
  }
};

export const saveSiteSettings = (settings: SiteSettings) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  return settings;
};

export const phoneHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const viberHref = (phone: string) => `viber://chat?number=%2B${phone.replace(/\D/g, "")}`;
export const whatsappHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;
