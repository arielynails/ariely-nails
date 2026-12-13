import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { createAdminSupabase } from "@/lib/supabase/server";

const buckets = new Set(["portfolio", "polishes"]);

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const form = await request.formData();
  const file = form.get("file");
  const bucket = String(form.get("bucket") ?? "");
  if (!buckets.has(bucket) || !(file instanceof File)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });

  if (error) return NextResponse.json({ error: "upload" }, { status: 500 });

  return NextResponse.json({ path: `${bucket}/${path}` });
}