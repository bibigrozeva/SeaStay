import { Link, useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useSeo } from "@/lib/seo";
import { useLang } from "@/i18n/LanguageContext";

const NotFound = () => {
  const location = useLocation();
  const { lang } = useLang();

  useSeo({
    title: "404 — SeaStay.bg",
    description: "The requested SeaStay.bg page could not be found.",
    path: location.pathname,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-24 text-center">
        <span className="inline-block wave-divider mb-6" />
        <h1 className="font-display text-6xl text-primary mb-3">404</h1>
        <p className="text-lg text-muted-foreground mb-8">
          {lang === "bg" ? "Страницата не е намерена." : "Page not found."}
        </p>
        <Link
          to="/"
          className="inline-flex rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90"
        >
          {lang === "bg" ? "Към началото" : "Return home"}
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
