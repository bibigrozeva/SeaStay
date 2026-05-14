import { Link, NavLink, useLocation } from "react-router-dom";
import { useLang } from "@/i18n/LanguageContext";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const Header = () => {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const links = [
    { to: "/", label: t.nav.home },
    { to: "/apartments", label: t.nav.apartments },
    { to: "/booking", label: t.nav.booking },
    { to: "/contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border/50">
      <div className="container flex items-center justify-between h-20">
        <Link to="/" className="flex items-center gap-1" aria-label="SeaStay.bg">
          <span className="font-display text-3xl text-primary leading-none">Sea</span>
          <span className="font-display text-3xl text-gold leading-none italic">Stay</span>
          <span className="font-display text-xl text-primary leading-none">.bg</span>
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                cn(
                  "text-sm tracking-wide transition-smooth relative pb-1",
                  isActive
                    ? "text-gold after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-px after:bg-gold"
                    : "text-foreground/80 hover:text-primary",
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2 text-sm">
          <button
            onClick={() => setLang("bg")}
            className={cn("px-1 transition-smooth", lang === "bg" ? "text-primary font-semibold" : "text-muted-foreground hover:text-primary")}
            aria-label="Български"
          >
            BG
          </button>
          <span className="text-border">|</span>
          <button
            onClick={() => setLang("en")}
            className={cn("px-1 transition-smooth", lang === "en" ? "text-gold font-semibold" : "text-muted-foreground hover:text-primary")}
            aria-label="English"
          >
            EN
          </button>
        </div>

        <button
          className="md:hidden p-2"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border/50 bg-background">
          <nav className="container flex flex-col py-4 gap-4">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn("text-base", isActive ? "text-gold" : "text-foreground")
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="flex items-center gap-2 pt-2 border-t border-border/50">
              <button onClick={() => setLang("bg")} className={cn(lang === "bg" ? "text-primary font-semibold" : "text-muted-foreground")}>BG</button>
              <span>|</span>
              <button onClick={() => setLang("en")} className={cn(lang === "en" ? "text-gold font-semibold" : "text-muted-foreground")}>EN</button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
