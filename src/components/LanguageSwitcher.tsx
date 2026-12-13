"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/lib/types";
import { touchIconBtnClass } from "@/lib/ui-classes";

const options: { code: Locale; flag: string; label: string }[] = [
  { code: "pt", flag: "🇧🇷", label: "Português" },
  { code: "en", flag: "🇬🇧", label: "English" },
  { code: "es", flag: "🇪🇸", label: "Español" },
  { code: "fr", flag: "🇫🇷", label: "Français" },
];

export function LanguageSwitcher({ compact }: { compact?: boolean }) {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function pick(next: Locale) {
    setOpen(false);
    if (next !== locale) router.replace(pathname, { locale: next });
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className={
          compact
            ? `${touchIconBtnClass} gap-1 border border-pink-muted bg-white px-2.5 text-xs font-medium text-foreground/80`
            : "flex min-h-11 items-center gap-1.5 rounded-full border border-pink-muted bg-white px-3 py-2 text-sm text-foreground/80 transition hover:border-pink hover:text-pink-strong"
        }
      >
        <Globe className="h-4 w-4 shrink-0 text-pink-strong" aria-hidden />
        {!compact && <span>{t("language")}</span>}
        {compact ? (
          <span className="uppercase">{locale}</span>
        ) : (
          <ChevronDown
            className={`h-3.5 w-3.5 text-foreground/45 transition ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        )}
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("language")}
          className="absolute right-0 z-[60] mt-2 min-w-[12rem] overflow-hidden rounded-xl border border-pink-muted bg-white py-1 shadow-lg max-sm:fixed max-sm:right-4 max-sm:top-[calc(3.25rem+env(safe-area-inset-top,0px))] max-sm:left-4 max-sm:mt-0"
        >
          {options.map(({ code, flag, label }) => {
            const active = locale === code;
            return (
              <li key={code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => pick(code)}
                  className={`flex min-h-12 w-full items-center gap-2 px-4 text-left text-base transition active:bg-pink-soft ${
                    active ? "font-medium text-pink-strong" : "text-foreground/80"
                  }`}
                >
                  <span aria-hidden>{flag}</span>
                  <span className="flex-1">{label}</span>
                  {active && <Check className="h-4 w-4 text-pink-strong" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}