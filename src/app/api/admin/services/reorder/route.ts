import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { createAdminSupabase } from "@/lib/supabase/server";

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const body = await request.json();
  const ids = body.ids;
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every((id: unknown) => typeof id === "string")) {
    return NextResponse.json({ error: "ids" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const results = await Promise.all(
    ids.map((id: string, index: number) =>
      supabase.from("services").update({ sort_order: index, updated_at: now }).eq("id", id)
    )
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) return NextResponse.json({ error: "db" }, { status: 500 });

  return NextResponse.json({ ok: true });
}