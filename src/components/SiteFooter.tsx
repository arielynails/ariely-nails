"use client";

import { useTranslations } from "next-intl";
import { STUDIO_MAPS_URL } from "@/lib/site-location";

const WHATSAPP = "34603854786";

export function SiteFooter() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="safe-bottom mt-auto border-t border-pink-muted/80 bg-white/70 backdrop-blur-md">
      <div className="safe-x mx-auto max-w-6xl px-4 py-8 text-sm text-foreground/70">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-medium text-foreground/85">{t("addressTitle")}</p>
            <p className="mt-1 max-w-md leading-relaxed">{t("address")}</p>
            <p className="mt-1 text-foreground/60">{t("addressHint")}</p>
            <a
              href={STUDIO_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block font-medium text-pink-strong hover:underline"
            >
              {t("openMaps")}
            </a>
          </div>
          <div className="flex flex-col gap-2 md:items-end md:text-right">
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-pink-strong hover:underline"
            >
              WhatsApp +34 603 854 786
            </a>
            <p>
              © {year} Ariely Nails. {t("rights")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}