import { formatPrice, pickLocalized } from "@/lib/i18n/localized";
import {
  formatDurationMinutes,
  pickWearDuration,
} from "@/lib/service-options";
import type { Locale, Service } from "@/lib/types";

export function PriceList({
  services,
  locale,
  fromLabel,
  sessionDurationLabel,
  wearDurationLabel,
  maintenanceLabel,
}: {
  services: Service[];
  locale: Locale;
  fromLabel: string;
  sessionDurationLabel: string;
  wearDurationLabel: string;
  maintenanceLabel: string;
}) {
  return (
    <ul className="grid items-start gap-3 sm:grid-cols-2">
      {services.map((s) => {
        const wear = pickWearDuration(s.wear_duration, locale);
        const sessionDuration = formatDurationMinutes(s.duration_minutes ?? 180, locale);
        const hasMaint =
          s.maintenance_enabled &&
          s.maintenance_price_cents != null &&
          s.maintenance_duration_minutes != null;
        const compact = !wear && !hasMaint;

        return (
          <li
            key={s.id}
            className={`rounded-xl border border-pink-muted/80 bg-white/65 shadow-sm backdrop-blur-md sm:px-5 ${
              compact ? "px-4 py-3" : "px-4 py-4"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-base font-medium leading-snug">
                  {pickLocalized(s.title, locale)}
                </p>
                <p className={`text-sm leading-relaxed text-foreground/70 ${compact ? "mt-1" : "mt-2"}`}>
                  {sessionDurationLabel}: {sessionDuration}
                  {wear ? (
                    <>
                      <span className="text-foreground/40"> · </span>
                      {wearDurationLabel}: {wear}
                    </>
                  ) : null}
                </p>
                {hasMaint && (
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">
                    <span className="font-medium text-foreground/80">{maintenanceLabel}</span>
                    {": "}
                    {formatPrice(s.maintenance_price_cents!, locale)}
                    <span className="text-foreground/40"> · </span>
                    {sessionDurationLabel}:{" "}
                    {formatDurationMinutes(s.maintenance_duration_minutes!, locale)}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-right text-sm font-semibold text-pink-strong md:text-base">
                <span className="sr-only">{fromLabel}</span>
                {formatPrice(s.price_cents, locale)}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}