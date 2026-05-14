import { useLang } from "@/i18n/LanguageContext";
import pier from "@/assets/sea-pomorie-pier.jpg";
import boats from "@/assets/sea-pomorie-boats.jpg";
import beach from "@/assets/sea-burgas-beach.jpg";
import tower from "@/assets/sea-burgas-tower.jpg";
import sunset from "@/assets/sea-sunset.jpg";
import building from "@/assets/sea-burgas-building.jpg";

const HeroCollage = () => {
  const { t } = useLang();

  return (
    <section className="relative overflow-hidden">
      {/* Collage grid — 3 columns × 2 rows on desktop */}
      <div className="relative">
        <div className="grid grid-cols-2 md:grid-cols-3 grid-rows-2 gap-1.5 md:gap-2 h-[72svh] min-h-[520px] md:h-[78vh] md:min-h-[560px]">
          {/* Left column tall */}
          <div className="row-span-2 relative">
            <img src={pier} alt="Pomorie pier sunset" className="w-full h-full object-cover" width={1024} height={1024} sizes="(min-width: 768px) 33vw, 50vw" fetchpriority="high" decoding="async" />
          </div>

          {/* Center top (will host hero text overlay) */}
          <div className="relative">
            <img src={sunset} alt="Black sea sunset" className="w-full h-full object-cover" width={1024} height={1024} sizes="(min-width: 768px) 33vw, 50vw" loading="lazy" decoding="async" />
          </div>

          {/* Right column tall */}
          <div className="row-span-2 relative hidden md:block">
            <img src={boats} alt="Pomorie fishing boats" className="w-full h-full object-cover" width={1024} height={1024} sizes="33vw" loading="lazy" decoding="async" />
          </div>

          {/* Center bottom split */}
          <div className="relative grid grid-cols-3 gap-2">
            <img src={beach} alt="Burgas beach sunset" className="w-full h-full object-cover" width={1024} height={1024} sizes="11vw" loading="lazy" decoding="async" />
            <img src={tower} alt="Burgas clock tower" className="w-full h-full object-cover" width={1024} height={1024} sizes="11vw" loading="lazy" decoding="async" />
            <img src={building} alt="Burgas historic building" className="w-full h-full object-cover" width={1024} height={1024} sizes="11vw" loading="lazy" decoding="async" />
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-background/10" />

        {/* Hero text overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
          <div className="relative max-w-2xl text-center px-2 py-10 md:px-10 md:py-14">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-primary leading-tight drop-shadow-[0_2px_12px_hsl(var(--background)/0.85)]">
              {t.hero.title1}
              <br />
              {t.hero.title2}{" "}
              <span className="text-gold italic">{t.hero.pomorie}</span>
              <br />
              {t.hero.and} <span className="text-gold italic">{t.hero.burgas}</span>
            </h1>
            <div className="flex justify-center my-5">
              <span className="wave-divider" aria-hidden />
            </div>
            <p className="text-base md:text-lg text-foreground/80 max-w-md mx-auto">
              {t.hero.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Soft cream wave overlay at the bottom */}
      <div className="relative -mt-px">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="block w-full h-16 md:h-24">
          <path d="M0,40 C240,90 480,0 720,30 C960,60 1200,20 1440,50 L1440,80 L0,80 Z" fill="hsl(var(--background))" />
        </svg>
      </div>
    </section>
  );
};

export default HeroCollage;
