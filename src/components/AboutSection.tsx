import { MapPin, MessageCircle } from "lucide-react";
import { ArielyPortrait } from "@/components/ArielyPortrait";
import { STUDIO_MAPS_URL } from "@/lib/site-location";

const WHATSAPP = "34603854786";

export function AboutSection({
  bio,
  whatsappLabel,
  contactLabel,
  locationLabel,
  addressLines,
  locationHint,
  openMapsLabel,
}: {
  title: string;
  bio: string;
  whatsappLabel: string;
  contactLabel: string;
  locationLabel: string;
  addressLines: string[];
  locationHint: string;
  openMapsLabel: string;
}) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-14">
      <ArielyPortrait size="lg" />
      <div>
        <p className="leading-relaxed text-foreground/80">{bio}</p>
        <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2">
          <div className="rounded-xl border border-pink-muted bg-pink-soft/40 p-5">
            <p className="text-sm text-foreground/55">{contactLabel}</p>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 text-base font-medium text-pink-strong hover:underline"
            >
              <MessageCircle size={20} />
              {whatsappLabel}: +34 603 854 786
            </a>
          </div>
          <div
            id="local"
            className="scroll-mt-28 rounded-xl border border-pink-muted bg-pink-soft/40 p-5"
          >
            <p className="text-sm text-foreground/55">{locationLabel}</p>
            <address className="mt-2 not-italic text-sm leading-relaxed text-foreground/85">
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
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-strong px-4 text-base font-semibold text-white active:opacity-95 sm:w-auto"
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