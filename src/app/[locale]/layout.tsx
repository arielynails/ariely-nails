import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site-url";
import { SiteBackground } from "@/components/SiteBackground";
import { SiteDialogProvider } from "@/components/SiteDialog";
import { locales } from "@/lib/types";
import "@/app/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const ogLocale: Record<(typeof locales)[number], string> = {
  pt: "pt_BR",
  en: "en_GB",
  es: "es_ES",
  fr: "fr_FR",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as (typeof locales)[number])) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "meta" });
  const base = getSiteUrl();
  const pageUrl = locale === routing.defaultLocale ? base : `${base}/${locale}`;
  const imageUrl = `${base}/og-share.jpg?v=2`;

  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: pageUrl,
      siteName: "Ariely Nails",
      locale: ogLocale[locale as (typeof locales)[number]],
      type: "website",
      images: [
        {
          url: imageUrl,
          secureUrl: imageUrl,
          width: 1200,
          height: 630,
          alt: "Ariely Nails",
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: [imageUrl],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as (typeof locales)[number])) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col bg-background text-foreground">
        <SiteBackground />
        <div className="relative z-[1] flex min-h-full flex-1 flex-col">
          <NextIntlClientProvider messages={messages}>
            <SiteDialogProvider>{children}</SiteDialogProvider>
          </NextIntlClientProvider>
        </div>
      </body>
    </html>
  );
}