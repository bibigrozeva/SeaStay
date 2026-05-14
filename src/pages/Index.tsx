import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroCollage from "@/components/HeroCollage";
import ApartmentCard from "@/components/ApartmentCard";
import { getManagedApartments } from "@/lib/apartment-management";
import { lodgingBusinessSchema, useSeo } from "@/lib/seo";
import { fetchSupabaseApartments } from "@/lib/supabase-data";
import { useLang } from "@/i18n/LanguageContext";

const Index = () => {
  const { t } = useLang();
  const features = [t.apartments.pomorieFeature, t.apartments.georgeFeature];
  const [apartments, setApartments] = useState(() => getManagedApartments());

  useSeo({
    title: "SeaStay.bg — Апартаменти под наем в Поморие и Бургас",
    description: "Директни резервации на уютни апартаменти на метри от морето в Поморие и Бургас.",
    path: "/",
    structuredData: lodgingBusinessSchema,
  });

  useEffect(() => {
    fetchSupabaseApartments()
      .then((data) => data && setApartments(data))
      .catch(() => setApartments(getManagedApartments()));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroCollage />

        {/* Apartment cards row */}
        <section className="container -mt-6 md:-mt-20 relative z-10 grid md:grid-cols-2 gap-6 md:gap-8">
          {apartments.map((apt, i) => (
            <ApartmentCard key={apt.slug} apartment={apt} feature={features[i]} />
          ))}
        </section>

        {/* Decorative palm-leaf accent / quick info */}
        <section className="container mt-16 md:mt-24 text-center max-w-3xl">
          <span className="inline-block wave-divider mb-6" />
          <h2 className="font-display text-3xl md:text-5xl text-primary mb-4">
            {t.hero.title1} {t.hero.title2}{" "}
            <span className="italic text-gold">{t.hero.pomorie}</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {t.footer.tagline}
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
