import type { LocalizedText, Locale } from "@/lib/types";

const TARGETS: Locale[] = ["en", "es", "fr"];

async function translatePtTo(text: string, target: Locale): Promise<string> {
  if (!text.trim() || target === "pt") return text.trim();

  try {
    const langpair = `pt|${target}`;
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text);
    url.searchParams.set("langpair", langpair);

    const res = await fetch(url, {
      next: { revalidate: 0 },
      headers: { "User-Agent": "ArielyNails/1.0" },
    });
    if (!res.ok) return text.trim();

    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
    };
    const out = data.responseData?.translatedText?.trim();
    if (!out || out.includes("MYMEMORY WARNING")) return text.trim();
    return out;
  } catch {
    return text.trim();
  }
}

/** Preenche en/es/fr a partir do texto em português (painel admin). */
export async function localizedFromPortuguese(ptText: string): Promise<LocalizedText> {
  const pt = ptText.trim();
  if (!pt) {
    return { pt: "", en: "", es: "", fr: "" };
  }

  const pairs = await Promise.all(
    TARGETS.map(async (locale) => [locale, await translatePtTo(pt, locale)] as const)
  );

  return {
    pt,
    en: pairs.find(([l]) => l === "en")?.[1] ?? pt,
    es: pairs.find(([l]) => l === "es")?.[1] ?? pt,
    fr: pairs.find(([l]) => l === "fr")?.[1] ?? pt,
  };
}