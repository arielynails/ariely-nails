import type { LocalizedText } from "@/lib/types";

/** Texto salvo antes da tradução automática (mesmo PT em todos os idiomas). */
export function localizedNeedsTranslation(
  value: LocalizedText | null | undefined
): boolean {
  if (!value?.pt?.trim()) return false;
  const pt = value.pt.trim();
  const others = [value.en, value.es, value.fr] as const;
  return others.every((t) => !t?.trim() || t.trim() === pt);
}