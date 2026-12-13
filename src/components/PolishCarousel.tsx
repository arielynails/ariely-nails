"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback } from "react";
import { polishColorLabel } from "@/lib/i18n/localized";
import { storagePublicUrl } from "@/lib/storage-url";
import { touchIconBtnClass } from "@/lib/ui-classes";
import type { Locale, PolishColor } from "@/lib/types";

export function PolishCarousel({
  colors,
  locale,
  empty,
  polishLabel,
  nailLabel,
}: {
  colors: PolishColor[];
  locale: Locale;
  empty: string;
  polishLabel: string;
  nailLabel: string;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (!colors.length) {
    return (
      <p className="rounded-2xl border border-dashed border-blush bg-card/50 px-6 py-12 text-center text-foreground/60">
        {empty}
      </p>
    );
  }

  return (
    <div className="relative">
      <p className="sr-only">{polishLabel}</p>
      <CarouselNav onPrev={scrollPrev} onNext={scrollNext} />
      <div className="overflow-hidden rounded-2xl" ref={emblaRef}>
        <div className="flex gap-4">
          {colors.map((c) => {
            const polishSrc = storagePublicUrl(c.polish_image_path) ?? c.polish_image_path;
            const nailSrc = storagePublicUrl(c.nail_image_path) ?? c.nail_image_path;
            const name = polishColorLabel(c.name, locale);
            return (
              <article
                key={c.id}
                className="min-w-[min(100%,22rem)] shrink-0 rounded-xl border border-pink-muted bg-white p-4 sm:min-w-[70%] md:min-w-[45%]"
              >
                <h3 className="mb-3 text-lg font-medium text-foreground">{name}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <figure>
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-blush">
                      <Image src={polishSrc} alt={`${name}, ${polishLabel}`} fill className="object-cover" />
                    </div>
                    <figcaption className="mt-1 text-xs text-foreground/60">{polishLabel}</figcaption>
                  </figure>
                  <figure>
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-blush">
                      <Image src={nailSrc} alt={`${name}, ${nailLabel}`} fill className="object-cover" />
                    </div>
                    <figcaption className="mt-1 text-xs text-foreground/60">{nailLabel}</figcaption>
                  </figure>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CarouselNav({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-10 flex items-center justify-between px-1">
      <button
        type="button"
        aria-label="Anterior"
        className={`${touchIconBtnClass} pointer-events-auto bg-card/95 shadow-md`}
        onClick={onPrev}
      >
        <ChevronLeft className="text-rose-deep" size={22} />
      </button>
      <button
        type="button"
        aria-label="Próximo"
        className={`${touchIconBtnClass} pointer-events-auto bg-card/95 shadow-md`}
        onClick={onNext}
      >
        <ChevronRight className="text-rose-deep" size={22} />
      </button>
    </div>
  );
}