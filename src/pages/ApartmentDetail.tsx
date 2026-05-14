import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AmenityKey } from "@/data/apartments";
import { getManagedApartment } from "@/lib/apartment-management";
import { apartmentSchema, breadcrumbSchema, useSeo } from "@/lib/seo";
import { fetchSupabaseApartment } from "@/lib/supabase-data";
import { useLang } from "@/i18n/LanguageContext";
import pomoriePier from "@/assets/sea-pomorie-pier.jpg";
import pomorieBoats from "@/assets/sea-pomorie-boats.jpg";
import burgasBeach from "@/assets/sea-burgas-beach.jpg";
import burgasBuilding from "@/assets/sea-burgas-building.jpg";
import burgasTower from "@/assets/sea-burgas-tower.jpg";
import seaSunset from "@/assets/sea-sunset.jpg";
import { Wifi, Snowflake, ChefHat, WashingMachine, TreePalm, Eye, Waves, Car, Users, Moon, Bed, MapPin, ChevronRight, X, type LucideIcon } from "lucide-react";

const ICONS: Record<AmenityKey, LucideIcon> = {
  wifi: Wifi, ac: Snowflake, kitchen: ChefHat, washer: WashingMachine,
  terrace: TreePalm, seaview: Eye, nearSea: Waves, parking: Car, parkingPaid: Car,
};

const detailImages = {
  "pomorie-6-3": [pomoriePier, pomorieBoats, seaSunset],
  "apartment-george": [burgasBeach, burgasBuilding, burgasTower],
};

const ApartmentDetail = () => {
  const { slug } = useParams();
  const { lang, t } = useLang();
  const [apt, setApt] = useState(() => getManagedApartment(slug || ""));
  const [activeImage, setActiveImage] = useState<string | null>(null);

  useEffect(() => {
    fetchSupabaseApartment(slug || "")
      .then((data) => data && setApt(data))
      .catch(() => setApt(getManagedApartment(slug || "")));
  }, [slug]);

  const name = apt ? (lang === "bg" ? apt.nameBg : apt.nameEn) : "Apartment";
  const city = apt ? (lang === "bg" ? apt.cityBg : apt.cityEn) : "Bulgaria";
  const description = apt ? (lang === "bg" ? apt.descriptionBg : apt.descriptionEn) : "SeaStay.bg apartment details.";
  const bedrooms = apt ? (lang === "bg" ? apt.bedroomsBg : apt.bedroomsEn) : "";

  useSeo({
    title: `${name} — SeaStay.bg`,
    description,
    path: `/apartments/${apt.slug}`,
    type: "article",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        apartmentSchema(name, city, `/apartments/${apt.slug}`, description),
        breadcrumbSchema([
          { name: "SeaStay.bg", path: "/" },
          { name: lang === "bg" ? "Апартаменти" : "Apartments", path: "/apartments" },
          { name, path: `/apartments/${apt?.slug ?? slug ?? ""}` },
        ]),
      ],
    },
  });

  if (!apt) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-24 text-center">
          <h1 className="font-display text-4xl">404</h1>
        </main>
        <Footer />
      </div>
    );
  }

  const monthLabels: Record<number, string> = {
    5: t.months.may, 6: t.months.jun, 7: t.months.jul, 8: t.months.aug, 9: t.months.sep,
  };
  const gallery = [apt.cover, ...(detailImages[apt.slug] ?? [])];
  const mapQuery = encodeURIComponent(`${city} ${name}`);
  const faqs = [
    {
      question: lang === "bg" ? "Как се потвърждава резервацията?" : "How is a booking confirmed?",
      answer: t.rules.confirmation,
    },
    {
      question: lang === "bg" ? "Има ли минимален престой?" : "Is there a minimum stay?",
      answer: t.rules.minStay,
    },
    {
      question: lang === "bg" ? "Как може да се плати?" : "How can I pay?",
      answer: t.rules.payment,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero image */}
        <div className="relative h-[55vh] min-h-[400px]">
          <img src={apt.cover} alt={name} className="w-full h-full object-cover" width={1280} height={896} sizes="100vw" fetchpriority="high" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
          <div className="absolute bottom-8 left-0 right-0 container">
            <div className="flex items-center gap-2 text-sm text-foreground/80 mb-2">
              <MapPin className="h-4 w-4 text-gold" /> {city}
            </div>
            <h1 className="font-display text-5xl md:text-6xl text-primary">{name}</h1>
          </div>
        </div>

        <div className="container py-12 grid lg:grid-cols-3 gap-10">
          {/* Left content */}
          <div className="lg:col-span-2 space-y-10">
            <section>
              <h2 className="font-display text-3xl text-primary mb-4">{t.apartmentDetails.gallery}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {gallery.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    onClick={() => setActiveImage(image)}
                    className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted"
                    aria-label={`${name} ${t.apartmentDetails.gallery} ${index + 1}`}
                  >
                    <img
                      src={image}
                      alt={`${name} ${t.apartmentDetails.gallery} ${index + 1}`}
                      className="h-full w-full object-cover transition-smooth group-hover:scale-105"
                      width={640}
                      height={480}
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                      sizes="(min-width: 768px) 25vw, 50vw"
                    />
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-display text-3xl text-primary mb-3">{t.apartmentDetails.description}</h2>
              <p className="text-foreground/80 leading-relaxed">{description}</p>
            </section>

            <section className="grid sm:grid-cols-3 gap-4">
              <div className="bg-card rounded-2xl p-5 shadow-soft">
                <Users className="h-5 w-5 text-gold mb-2" />
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{t.apartmentDetails.capacity}</div>
                <div className="font-display text-2xl text-primary">{apt.capacity}</div>
              </div>
              <div className="bg-card rounded-2xl p-5 shadow-soft">
                <Moon className="h-5 w-5 text-gold mb-2" />
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{t.apartmentDetails.minNights}</div>
                <div className="font-display text-2xl text-primary">{apt.minNights}</div>
              </div>
              <div className="bg-card rounded-2xl p-5 shadow-soft">
                <Bed className="h-5 w-5 text-gold mb-2" />
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{t.apartmentDetails.bedrooms}</div>
                <div className="text-sm text-primary leading-snug mt-1">{bedrooms}</div>
              </div>
            </section>

            <section>
              <h2 className="font-display text-3xl text-primary mb-4">{t.apartmentDetails.amenities}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {apt.amenities.map((a) => {
                  const Icon = ICONS[a] || Wifi;
                  return (
                    <div key={a} className="flex items-center gap-2 p-3 rounded-xl bg-muted/50 text-sm">
                      <Icon className="h-4 w-4 text-gold" />
                      {t.amenities[a]}
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="font-display text-3xl text-primary mb-4">{t.apartmentDetails.pricing}</h2>
              <div className="overflow-hidden rounded-2xl border border-border">
                <table className="w-full text-sm">
                  <tbody>
                    {Object.entries(apt.prices).map(([month, price]) => (
                      <tr key={month} className="border-b border-border/50 last:border-0">
                        <td className="px-5 py-3 font-medium text-primary">{monthLabels[Number(month)]}</td>
                        <td className="px-5 py-3 text-right">
                          {price === null ? (
                            <span className="text-destructive italic">{t.common.closed}</span>
                          ) : (
                            <span className="font-display text-xl text-gold">{price} {t.common.perNight}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="font-display text-3xl text-primary mb-4">{t.rules.title}</h2>
              <ul className="space-y-2 text-sm text-foreground/80">
                <li>• {t.rules.checkIn}</li>
                <li>• {t.rules.checkOut}</li>
                <li>• {t.rules.minStay}</li>
                <li>• {t.rules.maxGuests}</li>
                <li>• {t.rules.noSmoking}</li>
                <li>• {t.rules.noPets}</li>
                <li>• {t.rules.payment}</li>
                <li>• {t.rules.bankTransfer}</li>
                <li>• {t.rules.confirmation}</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-3xl text-primary mb-4">{lang === "bg" ? "Локация" : "Location"}</h2>
              <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <p className="font-medium text-primary">{city}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {lang === "bg"
                        ? "Точният адрес се изпраща след потвърждение на резервацията."
                        : "The exact address is shared after booking confirmation."}
                    </p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-gold hover:underline"
                    >
                      {lang === "bg" ? "Отвори в Google Maps" : "Open in Google Maps"}
                      <ChevronRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="font-display text-3xl text-primary mb-4">FAQ</h2>
              <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group p-5">
                    <summary className="cursor-pointer list-none font-medium text-primary">
                      {faq.question}
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar booking CTA */}
          <aside className="lg:col-span-1">
            <div className="sticky top-28 bg-card rounded-3xl shadow-card p-7">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">{t.apartments.from}</div>
              <div className="font-display text-4xl text-gold mb-1">
                {Math.min(...Object.values(apt.prices).filter((p): p is number => p !== null))} €
              </div>
              <div className="text-sm text-muted-foreground mb-6">{t.apartments.perNight}</div>
              <Link
                to={`/booking?apartment=${apt.slug}`}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 rounded-full font-medium transition-smooth"
              >
                {t.apartments.bookNow} <ChevronRight className="h-4 w-4" />
              </Link>
              <p className="text-xs text-muted-foreground mt-4 leading-relaxed">{t.rules.confirmation}</p>
            </div>
          </aside>
        </div>
      </main>
      {activeImage && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-primary/85 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setActiveImage(null)}
            className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-background text-primary shadow-soft"
            aria-label={lang === "bg" ? "Затвори галерията" : "Close gallery"}
          >
            <X className="h-5 w-5" />
          </button>
          <img src={activeImage} alt={name} className="max-h-[86vh] max-w-full rounded-2xl object-contain shadow-card" width={1280} height={896} decoding="async" />
        </div>
      )}
      <Footer />
    </div>
  );
};

export default ApartmentDetail;
