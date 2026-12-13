import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/session";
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

  const { image_path, caption, sort_order } = await request.json();
  if (!image_path) return NextResponse.json({ error: "image" }, { status: 400 });

  const { data, error } = await supabase
    .from("portfolio_items")
    .insert({ image_path, caption: caption ?? null, sort_order: sort_order ?? 0 })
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