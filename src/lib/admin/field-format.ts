/** Converte texto do admin em minutos (ex.: 1:30, 1,5, 90). */
export function parseDurationInput(raw: string): number {
  const t = raw.trim().toLowerCase();
  if (!t) return 0;

  if (t.includes(":")) {
    const [hPart, mPart] = t.split(":");
    const h = parseInt(hPart.replace(/\D/g, "") || "0", 10);
    const m = parseInt((mPart ?? "0").replace(/\D/g, "") || "0", 10);
    return h * 60 + Math.min(59, m);
  }

  const normalized = t.replace(",", ".");
  if (normalized.includes(".") && !normalized.endsWith("h")) {
    const hours = parseFloat(normalized);
    if (!Number.isNaN(hours)) return Math.round(hours * 60);
  }

  const onlyNum = parseInt(normalized.replace(/\D/g, ""), 10);
  if (onlyNum > 0 && onlyNum <= 12 && !normalized.includes(".")) {
    return onlyNum * 60;
  }
  if (onlyNum >= 15 && onlyNum <= 600) return onlyNum;

  const hours = parseFloat(normalized);
  if (!Number.isNaN(hours)) return Math.round(hours * 60);
  return 0;
}

/** Ex.: 90 → "1:30", 180 → "3:00" */
export function formatDurationInput(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const r = m % 60;
  return `${h}:${String(r).padStart(2, "0")}`;
}

export function snapDurationMinutes(minutes: number): number {
  const m = Math.max(15, Math.min(600, Math.round(minutes)));
  return Math.round(m / 15) * 15;
}

/** "15,5" / "15.50" → euros */
export function parseEuroInput(raw: string): number {
  const t = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!t) return 0;
  const n = parseFloat(t);
  return Number.isNaN(n) ? 0 : n;
}

/** euros → "15,50" */
export function formatEuroInput(euros: number): string {
  const n = Math.max(0, euros);
  return n.toFixed(2).replace(".", ",");
}