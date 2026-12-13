import { defineRouting } from "next-intl/routing";
import { locales } from "@/lib/types";

export const routing = defineRouting({
  locales: [...locales],
  defaultLocale: "pt",
  localePrefix: "as-needed",
  localeDetection: true,
});