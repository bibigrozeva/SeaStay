import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { breadcrumbSchema, useSeo } from "@/lib/seo";
import { useLang } from "@/i18n/LanguageContext";

const content = {
  bg: {
    title: "Правила и условия",
    subtitle: "Основна информация за резервации, плащане, лични данни и престой в SeaStay.bg.",
    updated: "Последна актуализация: 14 май 2026",
    sections: [
      {
        id: "privacy",
        title: "Политика за поверителност",
        items: [
          "Събираме само данните, нужни за обработка на заявка за резервация: име, телефон, имейл, избран апартамент, дати, брой гости, начин на плащане и съобщение.",
          "Данните се използват за потвърждение на резервацията, комуникация с госта и водене на история на заявките.",
          "Не продаваме лични данни и не ги предоставяме за маркетинг на трети страни.",
          "Можете да поискате достъп, корекция или изтриване на личните си данни на посочения имейл за контакт.",
        ],
      },
      {
        id: "terms",
        title: "Условия за резервация",
        items: [
          "Изпращането на формата е заявка за резервация, а не автоматично потвърдена резервация.",
          "Резервацията става валидна само след потвърждение от собственика.",
          "Минималният престой е 3 нощувки, освен ако собственикът не потвърди друго писмено.",
          "Максималният капацитет за всеки апартамент е 4 гости.",
        ],
      },
      {
        id: "cancellation",
        title: "Политика за анулиране",
        items: [
          "Анулиране или промяна на дати се заявява по телефон, имейл, Viber или WhatsApp.",
          "Такси, срокове и възстановяване на суми се уточняват при потвърждение на резервацията.",
          "При неявяване или късна промяна може да се приложат условията, потвърдени писмено за конкретната резервация.",
        ],
      },
      {
        id: "payment",
        title: "Плащане и депозит",
        items: [
          "Плащането може да бъде в брой или по банков превод според потвърдената уговорка.",
          "Банковият превод трябва да бъде направен преди настаняване.",
          "В момента сайтът не начислява такса почистване и не изисква депозит, освен ако не бъде договорено друго при потвърждение.",
        ],
      },
      {
        id: "house-rules",
        title: "Правила за престой",
        items: [
          "Настаняване: след 15:00. Напускане: до 11:00.",
          "Пушенето в апартамента е забранено.",
          "Домашни любимци не се допускат, освен при изрично писмено съгласие.",
          "Гостите са отговорни за щети, причинени по време на престоя.",
        ],
      },
      {
        id: "gdpr",
        title: "GDPR информация",
        items: [
          "Правното основание за обработка на данните е предприемане на стъпки за резервация и изпълнение на договорен престой.",
          "Данните се пазят само докато са нужни за резервационна, счетоводна или законова цел.",
          "За въпроси относно личните данни използвайте имейла в секцията за контакт.",
        ],
      },
      {
        id: "owner",
        title: "Данни за контакт и собственик",
        items: [
          "Имейл: bibigrozeva@gmail.com",
          "Телефон: +359876110160",
          "Окончателните данни за собственик или фирма трябва да бъдат потвърдени преди публично пускане, ако са законово изисквани.",
        ],
      },
      {
        id: "cookies",
        title: "Бисквитки",
        items: [
          "Сайтът използва само технически необходими локални настройки за език и временна функционалност.",
          "Не е активиран маркетинг или аналитичен доставчик. Ако такъв бъде добавен, ще бъде добавено и съответното уведомление за бисквитки.",
        ],
      },
    ],
  },
  en: {
    title: "Rules and Terms",
    subtitle: "Core information about bookings, payment, personal data and stays with SeaStay.bg.",
    updated: "Last updated: May 14, 2026",
    sections: [
      {
        id: "privacy",
        title: "Privacy Policy",
        items: [
          "We collect only the details needed to process a booking request: name, phone, email, selected apartment, dates, guest count, payment preference and message.",
          "The data is used to confirm bookings, communicate with guests and keep booking request history.",
          "We do not sell personal data and do not share it with third parties for marketing.",
          "You can request access, correction or deletion of your personal data via the contact email.",
        ],
      },
      {
        id: "terms",
        title: "Booking Conditions",
        items: [
          "Submitting the form creates a booking request, not an automatically confirmed reservation.",
          "A reservation is valid only after owner confirmation.",
          "The minimum stay is 3 nights unless the owner confirms otherwise in writing.",
          "The maximum capacity for each apartment is 4 guests.",
        ],
      },
      {
        id: "cancellation",
        title: "Cancellation Policy",
        items: [
          "Cancellation or date changes can be requested by phone, email, Viber or WhatsApp.",
          "Fees, deadlines and refunds are confirmed with the specific booking.",
          "No-shows or late changes may follow the written terms confirmed for that reservation.",
        ],
      },
      {
        id: "payment",
        title: "Payment And Deposit",
        items: [
          "Payment can be made in cash or by bank transfer according to the confirmed arrangement.",
          "Bank transfer must be completed before check-in.",
          "The site currently lists no cleaning fee and no deposit unless otherwise agreed at confirmation.",
        ],
      },
      {
        id: "house-rules",
        title: "House Rules",
        items: [
          "Check-in: after 15:00. Check-out: by 11:00.",
          "Smoking inside the apartment is not allowed.",
          "Pets are not allowed unless explicitly agreed in writing.",
          "Guests are responsible for damage caused during their stay.",
        ],
      },
      {
        id: "gdpr",
        title: "GDPR Notice",
        items: [
          "The legal basis for processing personal data is taking steps for a booking and performing an agreed stay.",
          "Data is kept only while needed for booking, accounting or legal purposes.",
          "For personal data questions, use the email in the contact section.",
        ],
      },
      {
        id: "owner",
        title: "Owner And Contact Details",
        items: [
          "Email: bibigrozeva@gmail.com",
          "Phone: +359876110160",
          "Final owner or company details should be confirmed before public launch if legally required.",
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        items: [
          "The site uses only technically necessary local settings for language and temporary functionality.",
          "No marketing or analytics provider is active. If one is added, the matching cookie notice will be added too.",
        ],
      },
    ],
  },
};

const Legal = () => {
  const { lang } = useLang();
  const page = content[lang];

  useSeo({
    title: lang === "bg" ? "Правила и условия — SeaStay.bg" : "Rules and Terms — SeaStay.bg",
    description:
      lang === "bg"
        ? "Правила за резервация, плащане, анулиране, лични данни и престой в SeaStay.bg."
        : "Booking, payment, cancellation, privacy and house rules for SeaStay.bg.",
    path: "/legal",
    structuredData: breadcrumbSchema([
      { name: "SeaStay.bg", path: "/" },
      { name: page.title, path: "/legal" },
    ]),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="container py-16">
          <header className="max-w-3xl mb-10">
            <span className="inline-block wave-divider mb-4" />
            <h1 className="font-display text-5xl text-primary">{page.title}</h1>
            <p className="mt-4 text-muted-foreground text-lg">{page.subtitle}</p>
            <p className="mt-3 text-sm text-muted-foreground">{page.updated}</p>
          </header>

          <div className="grid lg:grid-cols-[220px_1fr] gap-8 items-start">
            <nav className="lg:sticky lg:top-28 rounded-2xl border border-border bg-card p-5 text-sm">
              <ul className="space-y-2">
                {page.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="text-muted-foreground hover:text-gold transition-smooth">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-6">
              {page.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-28 rounded-2xl border border-border bg-card p-6 shadow-soft">
                  <h2 className="font-display text-3xl text-primary mb-4">{section.title}</h2>
                  <ul className="space-y-3 text-muted-foreground leading-relaxed">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Legal;
