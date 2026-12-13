import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { localizedFromString } from "@/lib/i18n/localized";
import { createAdminSupabase } from "@/lib/supabase/server";

function parseColorName(body: unknown): { ok: true; name: ReturnType<typeof localizedFromString> } | { ok: false } {
  if (typeof body === "string" && body.trim()) {
    return { ok: true, name: localizedFromString(body) };
  }
  if (body && typeof body === "object" && "pt" in body) {
    return { ok: true, name: body as ReturnType<typeof localizedFromString> };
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
  const parsed = parseColorName(body.name);
  if (!parsed.ok || !parsed.name.pt.trim()) {
    return NextResponse.json({ error: "name" }, { status: 400 });
  }
  if (!body.polish_image_path || !body.nail_image_path) {
    return NextResponse.json({ error: "images" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("polish_colors")
    .insert({
      name: parsed.name,
      polish_image_path: body.polish_image_path,
      nail_image_path: body.nail_image_path,
      sort_order: body.sort_order ?? 0,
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
  if (body.name !== undefined) {
    const parsed = parseColorName(body.name);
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