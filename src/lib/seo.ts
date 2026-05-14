import { useEffect } from "react";

const siteUrl = "https://seastay.bg";
const defaultImage = `${siteUrl}/og-image.svg`;

type SeoOptions = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: string;
  structuredData?: Record<string, unknown>;
};

const setMeta = (selector: string, attribute: "content" | "href", value: string) => {
  const element = document.head.querySelector(selector);
  if (element) {
    element.setAttribute(attribute, value);
  }
};

const setJsonLd = (data?: Record<string, unknown>) => {
  const id = "seastay-jsonld";
  document.getElementById(id)?.remove();
  if (!data) return;

  const script = document.createElement("script");
  script.id = id;
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
};

export const useSeo = ({ title, description, path = "/", image = defaultImage, type = "website", structuredData }: SeoOptions) => {
  useEffect(() => {
    const canonical = `${siteUrl}${path}`;
    document.title = title;
    setMeta('meta[name="description"]', "content", description);
    setMeta('link[rel="canonical"]', "href", canonical);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:type"]', "content", type);
    setMeta('meta[property="og:url"]', "content", canonical);
    setMeta('meta[property="og:image"]', "content", image);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('meta[name="twitter:image"]', "content", image);
    setJsonLd(structuredData);
  }, [description, image, path, structuredData, title, type]);
};

export const lodgingBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: "SeaStay.bg",
  url: siteUrl,
  email: "bibigrozeva@gmail.com",
  telephone: "+359876110160",
  areaServed: ["Pomorie", "Burgas", "Bulgarian Black Sea Coast"],
};

export const apartmentSchema = (name: string, city: string, path: string, description: string) => ({
  "@context": "https://schema.org",
  "@type": "Apartment",
  name,
  description,
  url: `${siteUrl}${path}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: city,
    addressCountry: "BG",
  },
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: `${siteUrl}${item.path}`,
  })),
});
