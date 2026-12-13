import { pickLocalized } from "@/lib/i18n/localized";
import type { Locale, LocalizedText, Service } from "@/lib/types";

export type ServiceVariant = "primary" | "maintenance";

const maintenancePrefix: Record<Locale, string> = {
  pt: "Manutenção",
  en: "Maintenance",
  es: "Mantenimiento",
  fr: "Entretien",
};

export function serviceOptionId(serviceId: string, variant: ServiceVariant): string {
  return variant === "primary" ? serviceId : `${serviceId}:maintenance`;
}

export function parseServiceOptionId(optionId: string): {
  serviceId: string;
  variant: ServiceVariant;
} {
  const idx = optionId.indexOf(":maintenance");
  if (idx !== -1) {
    return { serviceId: optionId.slice(0, idx), variant: "maintenance" };
  }
  return { serviceId: optionId, variant: "primary" };
}

export function resolveServiceBooking(
  service: Service,
  variant: ServiceVariant
): { duration_minutes: number; price_cents: number } {
  if (variant === "maintenance") {
    if (
      !service.maintenance_enabled ||
      service.maintenance_price_cents == null ||
      service.maintenance_duration_minutes == null
    ) {
      throw new Error("maintenance_unavailable");
    }
    return {
      duration_minutes: service.maintenance_duration_minutes,
      price_cents: service.maintenance_price_cents,
    };
  }
  return {
    duration_minutes: service.duration_minutes ?? 180,
    price_cents: service.price_cents,
  };
}

export function bookingOptionLabel(
  service: Service,
  variant: ServiceVariant,
  locale: Locale
): string {
  const base = pickLocalized(service.title, locale);
  if (variant === "maintenance") {
    return `${maintenancePrefix[locale]} — ${base}`;
  }
  return base;
}

export type BookableOption = {
  optionId: string;
  serviceId: string;
  variant: ServiceVariant;
  service: Service;
};

export function listBookableOptions(services: Service[]): BookableOption[] {
  const out: BookableOption[] = [];
  for (const service of services) {
    out.push({
      optionId: serviceOptionId(service.id, "primary"),
      serviceId: service.id,
      variant: "primary",
      service,
    });
    if (
      service.maintenance_enabled &&
      service.maintenance_price_cents != null &&
      service.maintenance_duration_minutes != null
    ) {
      out.push({
        optionId: serviceOptionId(service.id, "maintenance"),
        serviceId: service.id,
        variant: "maintenance",
        service,
      });
    }
  }
  return out;
}

export function formatDurationMinutes(minutes: number, locale: Locale): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;

  const hourWord = (n: number) => {
    if (locale === "en") return n === 1 ? "hour" : "hours";
    if (locale === "es") return n === 1 ? "hora" : "horas";
    if (locale === "fr") return n === 1 ? "heure" : "heures";
    return n === 1 ? "hora" : "horas";
  };

  const minWord = (n: number) => {
    if (locale === "en") return n === 1 ? "minute" : "minutes";
    if (locale === "es") return n === 1 ? "minuto" : "minutos";
    if (locale === "fr") return n === 1 ? "minute" : "minutes";
    return n === 1 ? "minuto" : "minutos";
  };

  const andWord =
    locale === "en" ? "and" : locale === "fr" ? "et" : "e";

  if (h === 0) return `${m} ${minWord(m)}`;
  if (m === 0) return `${h} ${hourWord(h)}`;
  return `${h} ${hourWord(h)} ${andWord} ${m} ${minWord(m)}`;
}

export function pickWearDuration(
  wear: LocalizedText | null | undefined,
  locale: Locale
): string | null {
  if (!wear) return null;
  const text = pickLocalized(wear, locale);
  return text.trim() ? text : null;
}