import aptPomorie from "@/assets/apt-pomorie.jpg";
import aptGeorge from "@/assets/apt-george.jpg";

export type ApartmentSlug = "pomorie-6-3" | "apartment-george";
export type AmenityKey = "wifi" | "ac" | "kitchen" | "washer" | "terrace" | "seaview" | "nearSea" | "parkingPaid" | "parking";

export interface Apartment {
  slug: ApartmentSlug;
  nameBg: string;
  nameEn: string;
  cityBg: string;
  cityEn: string;
  cover: string;
  capacity: number;
  minNights: number;
  bedroomsBg: string;
  bedroomsEn: string;
  descriptionBg: string;
  descriptionEn: string;
  amenities: AmenityKey[];
  /** Price per night EUR by month (5=May ... 9=September). null = closed */
  prices: Record<number, number | null>;
}

export const APARTMENTS: Apartment[] = [
  {
    slug: "pomorie-6-3",
    nameBg: "Pomorie 6.3",
    nameEn: "Pomorie 6.3",
    cityBg: "Поморие",
    cityEn: "Pomorie",
    cover: aptPomorie,
    capacity: 4,
    minNights: 3,
    bedroomsBg: "2 стаи / 2 спални зони — една отделна спалня + спална зона в хола",
    bedroomsEn: "2 rooms / 2 sleeping areas — one separate bedroom + sleeping area in the living room",
    descriptionBg:
      "Уютен апартамент на метри от морето в Поморие. Идеален за семейство или група приятели до 4 души. Светъл и просторен, с всички удобства за приятен престой.",
    descriptionEn:
      "Cozy apartment just steps from the sea in Pomorie. Perfect for a family or group of up to 4. Bright and spacious, with all the amenities for a pleasant stay.",
    amenities: ["wifi", "ac", "kitchen", "washer", "terrace", "seaview", "nearSea", "parkingPaid"],
    prices: { 5: 90, 6: 110, 7: 140, 8: 120, 9: 100 },
  },
  {
    slug: "apartment-george",
    nameBg: "Apartment George",
    nameEn: "Apartment George",
    cityBg: "Бургас",
    cityEn: "Burgas",
    cover: aptGeorge,
    capacity: 4,
    minNights: 3,
    bedroomsBg: "1 отделна спалня + 1 разтегателен диван в хола",
    bedroomsEn: "1 separate bedroom + 1 sofa bed in the living room",
    descriptionBg:
      "Елегантен апартамент в централната част на Бургас, на метри от морето и Морската градина. Подходящ за до 4 гости.",
    descriptionEn:
      "Elegant apartment in central Burgas, steps from the sea and the Sea Garden. Suitable for up to 4 guests.",
    amenities: ["wifi", "ac", "kitchen", "washer", "terrace", "seaview", "nearSea", "parking"],
    prices: { 5: 80, 6: 90, 7: 115, 8: 120, 9: null },
  },
];

export const getApartment = (slug: string) => APARTMENTS.find((a) => a.slug === slug);
