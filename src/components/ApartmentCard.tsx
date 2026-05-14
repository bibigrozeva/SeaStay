import { Link } from "react-router-dom";
import { useLang } from "@/i18n/LanguageContext";
import { Apartment } from "@/data/apartments";
import { MapPin, Users, Sparkles, Star, ChevronRight } from "lucide-react";

interface Props {
  apartment: Apartment;
  feature: string;
}

const ApartmentCard = ({ apartment, feature }: Props) => {
  const { lang, t } = useLang();
  const name = lang === "bg" ? apartment.nameBg : apartment.nameEn;
  const city = lang === "bg" ? apartment.cityBg : apartment.cityEn;

  return (
    <article className="group bg-card rounded-2xl shadow-card overflow-hidden transition-smooth hover:-translate-y-1 hover:shadow-gold/30">
      <div className="grid sm:grid-cols-2">
        <div className="relative aspect-[4/3] sm:h-auto sm:min-h-[260px] overflow-hidden">
          <img
            src={apartment.cover}
            alt={name}
            className="w-full h-full object-cover transition-smooth group-hover:scale-105"
            width={1280}
            height={896}
            loading="lazy"
            decoding="async"
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        </div>
        <div className="p-5 sm:p-7 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-3xl text-primary">{name}</h3>
            <Star className="h-5 w-5 text-gold fill-gold/20" />
          </div>
          <div className="my-3 h-px bg-gradient-to-r from-gold/60 to-transparent" />

          <ul className="space-y-2 text-sm text-foreground/80 mb-6">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gold" /> {city}</li>
            <li className="flex items-center gap-2"><Users className="h-4 w-4 text-gold" /> {apartment.capacity} {lang === "bg" ? "гости" : "guests"}</li>
            <li className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-gold" /> {feature}</li>
          </ul>

          <Link
            to={`/apartments/${apartment.slug}`}
            className="mt-auto inline-flex items-center justify-center gap-2 bg-gold text-gold-foreground hover:bg-gold/90 px-5 py-3 rounded-full font-medium transition-smooth shadow-gold w-full sm:w-fit"
          >
            {t.apartments.view}
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ApartmentCard;
