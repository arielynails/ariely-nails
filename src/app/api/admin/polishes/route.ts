import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { localizedFromString } from "@/lib/i18n/localized";
import { localizedFromPortuguese } from "@/lib/i18n/translate-localized";
import { createAdminSupabase } from "@/lib/supabase/server";
import type { LocalizedText } from "@/lib/types";

async function resolveColorName(
  body: Record<string, unknown>
): Promise<{ ok: true; name: LocalizedText } | { ok: false }> {
  if (typeof body.name_pt === "string" && body.name_pt.trim()) {
    return { ok: true, name: await localizedFromPortuguese(body.name_pt) };
  }
  const raw = body.name;
  if (typeof raw === "string" && raw.trim()) {
    return { ok: true, name: localizedFromString(raw) };
  }
  if (raw && typeof raw === "object" && "pt" in raw) {
    return { ok: true, name: raw as LocalizedText };
  }
  return { ok: false };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ items: [], offline: true });
  const { data } = await supabase
    .from("polish_colors")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const body = await request.json();
  const parsed = await resolveColorName(body);
  if (!parsed.ok || !parsed.name.pt.trim()) {
    return NextResponse.json({ error: "name" }, { status: 400 });
  }
  if (!body.polish_image_path || !body.nail_image_path) {
    return NextResponse.json({ error: "images" }, { status: 400 });
  }

  let nextSort = 0;
  if (typeof body.sort_order === "number") {
    nextSort = body.sort_order;
  } else {
    const { data: last } = await supabase
      .from("polish_colors")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    nextSort = (last?.sort_order ?? -1) + 1;
  }

  const { data, error } = await supabase
    .from("polish_colors")
    .insert({
      name: parsed.name,
      polish_image_path: body.polish_image_path,
      nail_image_path: body.nail_image_path,
      sort_order: nextSort,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "db" }, { status: 500 });
  return NextResponse.json({ item: data });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const body = await request.json();
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "id" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (body.name_pt !== undefined || body.name !== undefined) {
    const parsed = await resolveColorName(body);
    if (!parsed.ok) return NextResponse.json({ error: "name" }, { status: 400 });
    updates.name = parsed.name;
  }
  if (typeof body.sort_order === "number") updates.sort_order = body.sort_order;

  const { data, error } = await supabase
    .from("polish_colors")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "db" }, { status: 500 });
  return NextResponse.json({ item: data });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: "id" }, { status: 400 });

  const { error } = await supabase.from("polish_colors").update({ is_active: false }).eq("id", id);
  if (error) return NextResponse.json({ error: "db" }, { status: 500 });
  return NextResponse.json({ ok: true });
}