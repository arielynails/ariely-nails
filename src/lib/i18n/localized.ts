import type { Locale, LocalizedText } from "@/lib/types";

export function pickLocalized(
  value: LocalizedText | Record<string, string> | null | undefined,
  locale: Locale
): string {
  if (!value) return "";
  const record = value as Record<string, string>;
  return record[locale] ?? record.pt ?? record.en ?? Object.values(record)[0] ?? "";
}

/** Um único texto em todos os idiomas (ex.: nome de cor de esmalte). */
export function localizedFromString(text: string): LocalizedText {
  const t = text.trim();
  return { pt: t, en: t, es: t, fr: t };
}

export function polishColorLabel(
  name: LocalizedText | Record<string, string> | string | null | undefined,
  locale: Locale
): string {
  if (typeof name === "string") return name;
  return pickLocalized(name, locale);
}

export function formatPrice(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "pt" ? "pt-PT" : locale, {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}