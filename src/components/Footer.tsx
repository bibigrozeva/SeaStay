import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LanguageContext";
import { Link } from "react-router-dom";
import { Phone, Mail } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { loadSiteSettings, phoneHref } from "@/lib/site-settings";
import { fetchSupabaseSettings } from "@/lib/supabase-data";

const Footer = () => {
  const { lang, t } = useLang();
  const [settings, setSettings] = useState(() => loadSiteSettings());

  useEffect(() => {
    fetchSupabaseSettings()
      .then((data) => data && setSettings(data))
      .catch(() => setSettings(loadSiteSettings()));
  }, []);
  return (
    <footer className="mt-24 border-t border-border/60 bg-muted/40">
      <div className="container py-12 grid md:grid-cols-3 gap-10">
        <div>
          <div className="flex items-center gap-1 mb-3">
            <span className="font-display text-2xl text-primary">Sea</span>
            <span className="font-display text-2xl text-gold italic">Stay</span>
            <span className="font-display text-lg text-primary">.bg</span>
          </div>
          <p className="text-sm text-muted-foreground max-w-xs">{t.footer.tagline}</p>
        </div>
        <div>
          <h4 className="text-sm uppercase tracking-widest text-primary mb-4">{t.nav.apartments}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/apartments/pomorie-6-3" className="hover:text-gold transition-smooth">Pomorie 6.3</Link></li>
            <li><Link to="/apartments/apartment-george" className="hover:text-gold transition-smooth">Apartment George</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm uppercase tracking-widest text-primary mb-4">{t.contact.title}</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-gold" /> <a href={phoneHref(settings.phone)} onClick={() => trackEvent("phone_click", { source: "footer" })} className="hover:text-gold">{settings.phone}</a></li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-gold" /> <a href={`mailto:${settings.email}`} onClick={() => trackEvent("email_click", { source: "footer" })} className="hover:text-gold">{settings.email}</a></li>
            <li><Link to="/legal" className="hover:text-gold transition-smooth">{lang === "bg" ? "Правила и условия" : "Rules and terms"}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/50 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} SeaStay.bg — {t.footer.rights}
      </div>
    </footer>
  );
};

export default Footer;
