import { APARTMENTS, Apartment, ApartmentSlug, AmenityKey } from "@/data/apartments";

export type ApartmentPhoto = {
  url: string;
  isCover: boolean;
};

export type ApartmentOverride = {
  slug: ApartmentSlug;
  descriptionBg?: string;
  descriptionEn?: string;
  amenities?: AmenityKey[];
  prices?: Record<number, number | null>;
  photos?: ApartmentPhoto[];
};

const STORAGE_KEY = "seastay-apartment-overrides";

const isApartmentSlug = (value: string): value is ApartmentSlug => APARTMENTS.some((apartment) => apartment.slug === value);

export const loadApartmentOverrides = (): ApartmentOverride[] => {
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

const saveApartmentOverrides = (overrides: ApartmentOverride[]) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
};

const getOverride = (slug: ApartmentSlug, overrides = loadApartmentOverrides()) => overrides.find((override) => override.slug === slug);

const upsertOverride = (slug: ApartmentSlug, patch: Partial<ApartmentOverride>) => {
  const overrides = loadApartmentOverrides();
  const existing = getOverride(slug, overrides);
  const nextOverride: ApartmentOverride = { ...existing, slug, ...patch };
  const next = [nextOverride, ...overrides.filter((override) => override.slug !== slug)];
  saveApartmentOverrides(next);
  return next;
};

export const mergeApartmentOverride = (apartment: Apartment, override?: ApartmentOverride): Apartment => {
  const coverPhoto = override?.photos?.find((photo) => photo.isCover);

  return {
    ...apartment,
    descriptionBg: override?.descriptionBg ?? apartment.descriptionBg,
    descriptionEn: override?.descriptionEn ?? apartment.descriptionEn,
    amenities: override?.amenities ?? apartment.amenities,
    prices: { ...apartment.prices, ...(override?.prices ?? {}) },
    cover: coverPhoto?.url ?? apartment.cover,
  };
};

export const getManagedApartments = () => {
  const overrides = loadApartmentOverrides();
  return APARTMENTS.map((apartment) => mergeApartmentOverride(apartment, getOverride(apartment.slug, overrides)));
};

export const getManagedApartment = (slug: string) => {
  if (!isApartmentSlug(slug)) return undefined;
  return getManagedApartments().find((apartment) => apartment.slug === slug);
};

export const updateApartmentDescriptions = (slug: string, descriptionBg: string, descriptionEn: string) => {
  if (!isApartmentSlug(slug)) return loadApartmentOverrides();
  return upsertOverride(slug, { descriptionBg, descriptionEn });
};

export const updateApartmentAmenities = (slug: string, amenities: AmenityKey[]) => {
  if (!isApartmentSlug(slug)) return loadApartmentOverrides();
  return upsertOverride(slug, { amenities });
};

export const updateApartmentPrice = (slug: string, month: number, price: number | null) => {
  if (!isApartmentSlug(slug)) return loadApartmentOverrides();
  const current = getOverride(slug);
  return upsertOverride(slug, { prices: { ...(current?.prices ?? {}), [month]: price } });
};

export const addApartmentPhoto = (slug: string, url: string) => {
  if (!isApartmentSlug(slug) || !url.trim()) return loadApartmentOverrides();
  const current = getOverride(slug);
  const existingPhotos = current?.photos ?? [];
  return upsertOverride(slug, { photos: [...existingPhotos, { url: url.trim(), isCover: existingPhotos.length === 0 }] });
};

export const removeApartmentPhoto = (slug: string, url: string) => {
  if (!isApartmentSlug(slug)) return loadApartmentOverrides();
  const current = getOverride(slug);
  const photos = (current?.photos ?? []).filter((photo) => photo.url !== url);
  return upsertOverride(slug, { photos });
};

export const setApartmentCoverPhoto = (slug: string, url: string) => {
  if (!isApartmentSlug(slug)) return loadApartmentOverrides();
  const current = getOverride(slug);
  return upsertOverride(slug, {
    photos: (current?.photos ?? []).map((photo) => ({ ...photo, isCover: photo.url === url })),
  });
};

export const moveApartmentPhoto = (slug: string, url: string, direction: "up" | "down") => {
  if (!isApartmentSlug(slug)) return loadApartmentOverrides();
  const current = getOverride(slug);
  const photos = [...(current?.photos ?? [])];
  const index = photos.findIndex((photo) => photo.url === url);
  const nextIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || nextIndex < 0 || nextIndex >= photos.length) return loadApartmentOverrides();
  [photos[index], photos[nextIndex]] = [photos[nextIndex], photos[index]];
  return upsertOverride(slug, { photos });
};
