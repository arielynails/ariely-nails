import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { localizedFromPortuguese } from "@/lib/i18n/translate-localized";
import { createAdminSupabase } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ items: [], offline: true });
  const { data } = await supabase
    .from("portfolio_items")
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
  const { image_path } = body;
  if (!image_path) return NextResponse.json({ error: "image" }, { status: 400 });

  let caption = null;
  if (body.caption_pt === null) caption = null;
  else if (typeof body.caption_pt === "string" && body.caption_pt.trim()) {
    caption = await localizedFromPortuguese(body.caption_pt);
  } else if (body.caption) caption = body.caption;

  let nextSort = 0;
  if (typeof body.sort_order === "number") {
    nextSort = body.sort_order;
  } else {
    const { data: last } = await supabase
      .from("portfolio_items")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    nextSort = (last?.sort_order ?? -1) + 1;
  }

  const { data, error } = await supabase
    .from("portfolio_items")
    .insert({ image_path, caption, sort_order: nextSort })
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
  if (body.caption_pt === null) updates.caption = null;
  else if (typeof body.caption_pt === "string") {
    updates.caption = body.caption_pt.trim()
      ? await localizedFromPortuguese(body.caption_pt)
      : null;
  }
  if (typeof body.sort_order === "number") updates.sort_order = body.sort_order;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "empty" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("portfolio_items")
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
  await supabase.from("portfolio_items").update({ is_active: false }).eq("id", id);
  return NextResponse.json({ ok: true });
}