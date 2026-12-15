"use client";

import { useTranslations } from "next-intl";
import { InstagramIcon } from "@/components/InstagramIcon";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  STUDIO_PHONE_DISPLAY,
  STUDIO_WHATSAPP_URL,
} from "@/lib/site-contact";
import { STUDIO_MAPS_URL } from "@/lib/site-location";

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
              href={STUDIO_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-pink-strong hover:underline"
            >
              WhatsApp {STUDIO_PHONE_DISPLAY}
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-pink-strong hover:underline md:justify-end"
            >
              <InstagramIcon size={16} className="shrink-0" />
              {t("instagram")} @{INSTAGRAM_HANDLE}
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