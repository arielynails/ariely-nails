import Image from "next/image";
import { pickLocalized } from "@/lib/i18n/localized";
import { storagePublicUrl } from "@/lib/storage-url";
import type { Locale, PortfolioItem } from "@/lib/types";

export function PortfolioGrid({
  items,
  locale,
  empty,
}: {
  items: PortfolioItem[];
  locale: Locale;
  empty: string;
}) {
  if (!items.length) {
    return (
      <p className="rounded-xl border border-dashed border-pink-muted bg-pink-soft/30 px-6 py-12 text-center text-foreground/55">
        {empty}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {items.map((item) => {
        const src = storagePublicUrl(item.image_path) ?? item.image_path;
        const alt = pickLocalized(item.caption ?? undefined, locale) || "Nail art";
        return (
          <figure
            key={item.id}
            className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-pink-soft"
          >
            <Image
              src={src}
              alt={alt}
              fill
              className="object-cover transition duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 33vw"
            />
          </figure>
        );
      })}
    </div>
  );
}