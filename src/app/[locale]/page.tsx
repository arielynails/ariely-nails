import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutSection } from "@/components/AboutSection";
import { BookingSection } from "@/components/BookingSection";
import { PolishCarousel } from "@/components/PolishCarousel";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { PriceList } from "@/components/PriceList";
import { Section } from "@/components/Section";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroSection } from "@/components/HeroSection";
import { SiteHeader } from "@/components/SiteHeader";
import {
  getPolishes,
  getPortfolio,
  getServices,
} from "@/lib/data/queries";
import { locales, type Locale } from "@/lib/types";

async function HomeContent({ locale }: { locale: Locale }) {
  const t = await getTranslations();
  const [services, portfolio, polishes] = await Promise.all([
    getServices(),
    getPortfolio(),
    getPolishes(),
  ]);

  return (
    <main>
      <HeroSection
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        cta={t("hero.cta")}
        photoAlt={t("hero.photoAlt")}
      />

      <Section id="precos" title={t("prices.title")} subtitle={t("prices.subtitle")}>
        <PriceList
          services={services}
          locale={locale}
          fromLabel={t("prices.from")}
          sessionDurationLabel={t("prices.sessionDuration")}
          wearDurationLabel={t("prices.wearDuration")}
          maintenanceLabel={t("prices.maintenance")}
        />
      </Section>

      <Section id="trabalhos" title={t("portfolio.title")} subtitle={t("portfolio.subtitle")}>
        <PortfolioGrid items={portfolio} locale={locale} empty={t("portfolio.empty")} />
      </Section>

      <Section id="cores" title={t("colors.title")} subtitle={t("colors.subtitle")}>
        <PolishCarousel
          colors={polishes}
          locale={locale}
          empty={t("colors.empty")}
          polishLabel={t("colors.polish")}
          nailLabel={t("colors.onNails")}
        />
      </Section>

      <Section id="sobre" title={t("about.title")}>
        <AboutSection
          title={t("about.title")}
          bio={t("about.bio")}
          whatsappLabel={t("about.whatsapp")}
          contactLabel={t("about.contact")}
          locationLabel={t("about.location")}
          addressLines={[
            t("about.addressLine1"),
            t("about.addressLine2"),
          ]}
          locationHint={t("about.locationHint")}
          openMapsLabel={t("about.openMaps")}
          callLabel={t("about.call")}
          openWhatsAppLabel={t("about.openWhatsApp")}
          instagramLabel={t("about.instagram")}
          followInstagramLabel={t("about.followInstagram")}
        />
      </Section>

      <Section id="agendar" title={t("booking.title")} subtitle={t("booking.subtitle")}>
        <BookingSection services={services} />
      </Section>
    </main>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale = localeParam as Locale;
  if (!locales.includes(locale)) return null;
  setRequestLocale(locale);

  return (
    <>
      <SiteHeader />
      <Suspense
        fallback={
          <main className="mx-auto max-w-6xl px-4 py-24 text-center text-sm text-foreground/50">
            …
          </main>
        }
      >
        <HomeContent locale={locale} />
      </Suspense>
      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
    </>
  );
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}