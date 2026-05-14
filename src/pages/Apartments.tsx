import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ApartmentCard from "@/components/ApartmentCard";
import { EmptyState, ErrorState, LoadingState } from "@/components/LoadState";
import { getManagedApartments } from "@/lib/apartment-management";
import { breadcrumbSchema, useSeo } from "@/lib/seo";
import { fetchSupabaseApartments } from "@/lib/supabase-data";
import { useLang } from "@/i18n/LanguageContext";

type PageStatus = "loading" | "ready" | "error";

const Apartments = () => {
  const { lang, t } = useLang();
  const features = [t.apartments.pomorieFeature, t.apartments.georgeFeature];
  const [apartments, setApartments] = useState(() => getManagedApartments());
  const [status, setStatus] = useState<PageStatus>("loading");

  useSeo({
    title: "Апартаменти — SeaStay.bg",
    description: "Разгледайте апартаменти за морска почивка в Поморие и Бургас.",
    path: "/apartments",
    structuredData: breadcrumbSchema([
      { name: "SeaStay.bg", path: "/" },
      { name: "Апартаменти", path: "/apartments" },
    ]),
  });

  useEffect(() => {
    fetchSupabaseApartments()
      .then((data) => {
        if (data) setApartments(data);
        setStatus("ready");
      })
      .catch(() => {
        setApartments(getManagedApartments());
        setStatus("error");
      });
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-12 md:py-16">
        <header className="text-center mb-12">
          <span className="inline-block wave-divider mb-4" />
          <h1 className="font-display text-4xl md:text-5xl text-primary">{t.nav.apartments}</h1>
        </header>
        {status === "loading" && <LoadingState title={lang === "bg" ? "Зареждане на апартаменти" : "Loading apartments"} />}
        {status === "error" && (
          <div className="mb-8">
            <ErrorState
              title={lang === "bg" ? "Показваме запазените данни" : "Showing saved data"}
              message={lang === "bg" ? "Връзката с базата данни не е налична в момента." : "The database connection is not available right now."}
            />
          </div>
        )}
        {status !== "loading" && apartments.length === 0 && (
          <EmptyState
            title={lang === "bg" ? "Няма добавени апартаменти" : "No apartments yet"}
            message={lang === "bg" ? "Добавете апартамент от администрацията." : "Add an apartment from the admin area."}
          />
        )}
        {status !== "loading" && apartments.length > 0 && (
          <div className="grid md:grid-cols-2 gap-8">
            {apartments.map((apt, i) => (
              <ApartmentCard key={apt.slug} apartment={apt} feature={features[i]} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Apartments;
