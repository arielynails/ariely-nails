import { MapPin, MessageCircle, Phone } from "lucide-react";
import { ArielyPortrait } from "@/components/ArielyPortrait";
import { InstagramIcon } from "@/components/InstagramIcon";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  STUDIO_PHONE_DISPLAY,
  STUDIO_TEL_URL,
  STUDIO_WHATSAPP_URL,
} from "@/lib/site-contact";
import { STUDIO_MAPS_URL } from "@/lib/site-location";

const primaryBtn =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-strong px-4 text-base font-semibold text-white transition hover:opacity-95 active:opacity-95";

const secondaryBtn =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-pink-strong/80 bg-white px-4 text-base font-semibold text-pink-strong transition hover:bg-pink-soft active:opacity-95";

export function AboutSection({
  bio,
  whatsappLabel,
  contactLabel,
  locationLabel,
  addressLines,
  locationHint,
  openMapsLabel,
  callLabel,
  openWhatsAppLabel,
  instagramLabel,
  followInstagramLabel,
}: {
  title: string;
  bio: string;
  whatsappLabel: string;
  contactLabel: string;
  locationLabel: string;
  addressLines: string[];
  locationHint: string;
  openMapsLabel: string;
  callLabel: string;
  openWhatsAppLabel: string;
  instagramLabel: string;
  followInstagramLabel: string;
}) {
  return (
    <div className="grid items-start gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14">
      <ArielyPortrait size="lg" />
      <div className="min-w-0">
        <p className="leading-relaxed text-foreground/80">{bio}</p>
        <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2 md:items-stretch">
          <div className="flex h-full flex-col rounded-xl border border-pink-muted bg-pink-soft/40 p-5">
            <p className="text-sm font-medium text-foreground/55">{contactLabel}</p>
            <p className="mt-2 text-sm text-foreground/75">
              <span className="font-medium text-foreground/85">{whatsappLabel}:</span>{" "}
              <span className="whitespace-nowrap">{STUDIO_PHONE_DISPLAY}</span>
            </p>
            <div className="mt-4 flex w-full flex-col gap-3">
              <a
                href={STUDIO_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryBtn}
              >
                <MessageCircle size={18} />
                {openWhatsAppLabel}
              </a>
              <a href={STUDIO_TEL_URL} className={secondaryBtn}>
                <Phone size={18} />
                {callLabel}
              </a>
            </div>
            <div className="mt-5 border-t border-pink-muted/80 pt-5">
              <p className="text-sm font-medium text-foreground/55">{instagramLabel}</p>
              <p className="mt-2 text-base font-medium text-foreground/85">
                @{INSTAGRAM_HANDLE}
              </p>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${primaryBtn} mt-3`}
              >
                <InstagramIcon size={18} />
                {followInstagramLabel}
              </a>
            </div>
          </div>
          <div
            id="local"
            className="flex h-full flex-col scroll-mt-28 rounded-xl border border-pink-muted bg-pink-soft/40 p-5"
          >
            <p className="text-sm font-medium text-foreground/55">{locationLabel}</p>
            <address className="mt-2 flex-1 not-italic text-sm leading-relaxed text-foreground/85">
              {addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <span className="mt-1 block text-foreground/65">{locationHint}</span>
            </address>
            <a
              href={STUDIO_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryBtn} mt-4 md:mt-auto`}
            >
              <MapPin size={18} />
              {openMapsLabel}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}