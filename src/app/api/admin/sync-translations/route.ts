import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { localizedNeedsTranslation } from "@/lib/i18n/localized-health";
import { localizedFromPortuguese } from "@/lib/i18n/translate-localized";
import { createAdminSupabase } from "@/lib/supabase/server";
import type { LocalizedText } from "@/lib/types";

const PAUSE_MS = 400;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const now = new Date().toISOString();
  let services = 0;
  let polishes = 0;
  let portfolio = 0;

  const { data: serviceRows } = await supabase
    .from("services")
    .select("id, title, wear_duration")
    .eq("is_active", true);

  for (const row of serviceRows ?? []) {
    const updates: Record<string, unknown> = { updated_at: now };
    const title = row.title as LocalizedText;
    let changed = false;

    if (localizedNeedsTranslation(title)) {
      updates.title = await localizedFromPortuguese(title.pt);
      changed = true;
      await sleep(PAUSE_MS);
    }

    const wear = row.wear_duration as LocalizedText | null;
    if (wear && localizedNeedsTranslation(wear)) {
      updates.wear_duration = await localizedFromPortuguese(wear.pt);
      changed = true;
      await sleep(PAUSE_MS);
    }

    if (changed) {
      await supabase.from("services").update(updates).eq("id", row.id);
      services += 1;
    }
  }

  const { data: polishRows } = await supabase
    .from("polish_colors")
    .select("id, name")
    .eq("is_active", true);

  for (const row of polishRows ?? []) {
    const name = row.name as LocalizedText;
    if (!localizedNeedsTranslation(name)) continue;
    const translated = await localizedFromPortuguese(name.pt);
    await supabase.from("polish_colors").update({ name: translated }).eq("id", row.id);
    polishes += 1;
    await sleep(PAUSE_MS);
  }

  const { data: portfolioRows } = await supabase
    .from("portfolio_items")
    .select("id, caption")
    .eq("is_active", true);

  for (const row of portfolioRows ?? []) {
    const caption = row.caption as LocalizedText | null;
    if (!caption || !localizedNeedsTranslation(caption)) continue;
    const translated = await localizedFromPortuguese(caption.pt);
    await supabase.from("portfolio_items").update({ caption: translated }).eq("id", row.id);
    portfolio += 1;
    await sleep(PAUSE_MS);
  }

  return NextResponse.json({ ok: true, services, polishes, portfolio });
}