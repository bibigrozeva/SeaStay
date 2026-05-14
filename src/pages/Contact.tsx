import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLang } from "@/i18n/LanguageContext";
import { Phone, Mail, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { breadcrumbSchema, useSeo } from "@/lib/seo";
import { loadSiteSettings, phoneHref, viberHref, whatsappHref } from "@/lib/site-settings";
import { fetchSupabaseSettings } from "@/lib/supabase-data";

const Contact = () => {
  const { t } = useLang();
  const [settings, setSettings] = useState(() => loadSiteSettings());

  useSeo({
    title: "Контакти — SeaStay.bg",
    description: "Свържете се със SeaStay.bg за резервации в Поморие и Бургас.",
    path: "/contact",
    structuredData: breadcrumbSchema([
      { name: "SeaStay.bg", path: "/" },
      { name: "Контакти", path: "/contact" },
    ]),
  });

  useEffect(() => {
    fetchSupabaseSettings()
      .then((data) => data && setSettings(data))
      .catch(() => setSettings(loadSiteSettings()));
  }, []);
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-12 md:py-16">
        <header className="text-center mb-12 max-w-2xl mx-auto">
          <span className="inline-block wave-divider mb-4" />
          <h1 className="font-display text-4xl md:text-5xl text-primary">{t.contact.title}</h1>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          <a href={phoneHref(settings.phone)} onClick={() => trackEvent("phone_click")} className="bg-card rounded-2xl shadow-card p-5 sm:p-8 text-center transition-smooth hover:-translate-y-1">
            <Phone className="h-8 w-8 text-gold mx-auto mb-3" />
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">{t.contact.phone}</div>
            <div className="font-display text-2xl text-primary">{settings.phone}</div>
          </a>
          {settings.viberEnabled && (
            <a href={viberHref(settings.phone)} onClick={() => trackEvent("viber_click")} className="bg-card rounded-2xl shadow-card p-5 sm:p-8 text-center transition-smooth hover:-translate-y-1">
              <MessageCircle className="h-8 w-8 text-gold mx-auto mb-3" />
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Viber</div>
              <div className="font-display text-2xl text-primary">{t.contact.yes}</div>
              <p className="mt-2 text-xs text-muted-foreground">
                {t.contact.viberFallback}
              </p>
            </a>
          )}
          {settings.whatsappEnabled && (
            <a href={whatsappHref(settings.phone)} onClick={() => trackEvent("whatsapp_click")} target="_blank" rel="noreferrer" className="bg-card rounded-2xl shadow-card p-5 sm:p-8 text-center transition-smooth hover:-translate-y-1">
              <MessageCircle className="h-8 w-8 text-gold mx-auto mb-3" />
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">WhatsApp</div>
              <div className="font-display text-2xl text-primary">{t.contact.yes}</div>
            </a>
          )}
          <a href={`mailto:${settings.email}`} onClick={() => trackEvent("email_click")} className="bg-card rounded-2xl shadow-card p-5 sm:p-8 text-center transition-smooth hover:-translate-y-1">
            <Mail className="h-8 w-8 text-gold mx-auto mb-3" />
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">{t.contact.email}</div>
            <div className="font-display text-base text-primary break-all">{settings.email}</div>
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
