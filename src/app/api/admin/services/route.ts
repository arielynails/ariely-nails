import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { createAdminSupabase } from "@/lib/supabase/server";

const localizedSchema = z.object({
  pt: z.string(),
  en: z.string(),
  es: z.string(),
  fr: z.string(),
});

const serviceSchema = z.object({
  title: localizedSchema,
  price_cents: z.number().int().min(0),
  duration_minutes: z
    .number()
    .int()
    .min(15)
    .max(600)
    .refine((n) => n % 15 === 0, { message: "duration_step" })
    .optional(),
  wear_duration: localizedSchema.nullable().optional(),
  maintenance_enabled: z.boolean().optional(),
  maintenance_price_cents: z.number().int().min(0).nullable().optional(),
  maintenance_duration_minutes: z
    .number()
    .int()
    .min(15)
    .max(600)
    .refine((n) => n % 15 === 0, { message: "duration_step" })
    .nullable()
    .optional(),
  sort_order: z.number().int().optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ items: [], offline: true });
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) return NextResponse.json({ error: "db", detail: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: "id" }, { status: 400 });

  const { error } = await supabase
    .from("services")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return NextResponse.json({ error: "db" }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const json = await request.json();
  const parsed = serviceSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const { data, error } = await supabase
    .from("services")
    .insert({
      title: parsed.data.title,
      price_cents: parsed.data.price_cents,
      duration_minutes: parsed.data.duration_minutes ?? 180,
      wear_duration: parsed.data.wear_duration ?? null,
      maintenance_enabled: parsed.data.maintenance_enabled ?? false,
      maintenance_price_cents: parsed.data.maintenance_price_cents ?? null,
      maintenance_duration_minutes: parsed.data.maintenance_duration_minutes ?? null,
      sort_order: parsed.data.sort_order ?? 0,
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

  const json = await request.json();
  const id = typeof json.id === "string" ? json.id : "";
  if (!id) return NextResponse.json({ error: "id" }, { status: 400 });

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (json.title) {
    const t = serviceSchema.shape.title.safeParse(json.title);
    if (t.success) updates.title = t.data;
  }
  if (typeof json.price_cents === "number") updates.price_cents = json.price_cents;
  if (typeof json.duration_minutes === "number") {
    const d = json.duration_minutes;
    if (d % 15 !== 0 || d < 15 || d > 600) {
      return NextResponse.json({ error: "invalid_duration" }, { status: 400 });
    }
    updates.duration_minutes = d;
  }
  if (json.wear_duration === null) updates.wear_duration = null;
  else if (json.wear_duration) {
    const w = localizedSchema.safeParse(json.wear_duration);
    if (w.success) updates.wear_duration = w.data;
  }
  if (typeof json.maintenance_enabled === "boolean") {
    updates.maintenance_enabled = json.maintenance_enabled;
  }
  if (json.maintenance_price_cents === null) updates.maintenance_price_cents = null;
  else if (typeof json.maintenance_price_cents === "number") {
    updates.maintenance_price_cents = json.maintenance_price_cents;
  }
  if (json.maintenance_duration_minutes === null) updates.maintenance_duration_minutes = null;
  else if (typeof json.maintenance_duration_minutes === "number") {
    const d = json.maintenance_duration_minutes;
    if (d % 15 !== 0 || d < 15 || d > 600) {
      return NextResponse.json({ error: "invalid_duration" }, { status: 400 });
    }
    updates.maintenance_duration_minutes = d;
  }
  if (typeof json.is_active === "boolean") updates.is_active = json.is_active;

  const { data, error } = await supabase
    .from("services")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "db" }, { status: 500 });
  return NextResponse.json({ item: data });
}