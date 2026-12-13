"use client";

import { Link } from "@/i18n/navigation";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { touchIconBtnClass } from "@/lib/ui-classes";

const links = [
  { href: "#precos", key: "prices" as const },
  { href: "#trabalhos", key: "portfolio" as const },
  { href: "#cores", key: "colors" as const },
  { href: "#sobre", key: "about" as const },
  { href: "#local", key: "location" as const },
  { href: "#agendar", key: "book" as const },
];

export function SiteHeader() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-pink-muted/70 bg-white/75 backdrop-blur-lg safe-top">
      <div className="safe-x mx-auto max-w-6xl px-4 py-2 md:py-3">
        <nav className="hidden flex-wrap items-center justify-center gap-x-5 gap-y-2 md:flex lg:gap-x-6">
          {links.map((l) => (
            <a
              key={l.key}
              href={l.href}
              className="rounded-lg px-2 py-1.5 text-sm text-foreground/75 hover:text-pink-strong"
            >
              {t(l.key)}
            </a>
          ))}
          <LanguageSwitcher />
          <Link
            href="/admin"
            className="rounded-lg px-2 py-1.5 text-xs text-foreground/45 hover:text-foreground/65"
          >
            {t("admin")}
          </Link>
        </nav>

        <div className="flex items-center justify-between gap-2 md:hidden">
          <a
            href="#agendar"
            className="truncate text-sm font-semibold text-pink-strong"
            onClick={() => setOpen(false)}
          >
            Ariely Nails
          </a>
          <div className="flex shrink-0 items-center gap-1">
            <LanguageSwitcher compact />
            <button
              type="button"
              aria-label={open ? t("closeMenu") : t("openMenu")}
              aria-expanded={open}
              className={`${touchIconBtnClass} hover:bg-pink-soft`}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <nav className="safe-x border-t border-pink-muted bg-white/95 px-4 pb-4 md:hidden">
          <ul className="flex max-h-[min(70vh,22rem)] flex-col gap-1 overflow-y-auto overscroll-contain pt-2">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.href}
                  className="flex min-h-12 items-center justify-center rounded-xl px-4 text-base font-medium text-foreground/90 active:bg-pink-soft"
                  onClick={() => setOpen(false)}
                >
                  {t(l.key)}
                </a>
              </li>
            ))}
            <li className="mt-1 border-t border-pink-muted/80 pt-2">
              <Link
                href="/admin"
                className="flex min-h-11 items-center justify-center text-sm text-foreground/50"
                onClick={() => setOpen(false)}
              >
                {t("admin")}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}