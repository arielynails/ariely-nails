import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { localizedFromPortuguese } from "@/lib/i18n/translate-localized";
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

  let title;
  if (typeof json.title_pt === "string") {
    title = await localizedFromPortuguese(json.title_pt);
  } else {
    const parsed = serviceSchema.safeParse(json);
    if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
    title = parsed.data.title;
  }

  const price_cents =
    typeof json.price_cents === "number" ? json.price_cents : 1500;
  const duration_minutes =
    typeof json.duration_minutes === "number" ? json.duration_minutes : 180;

  let wear_duration: Awaited<ReturnType<typeof localizedFromPortuguese>> | null = null;
  if (json.wear_duration_pt === null) wear_duration = null;
  else if (typeof json.wear_duration_pt === "string" && json.wear_duration_pt.trim()) {
    wear_duration = await localizedFromPortuguese(json.wear_duration_pt);
  } else if (json.wear_duration) {
    const w = localizedSchema.safeParse(json.wear_duration);
    if (w.success) wear_duration = w.data;
  }

  let nextSort = 0;
  if (typeof json.sort_order === "number") {
    nextSort = json.sort_order;
  } else {
    const { data: last } = await supabase
      .from("services")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    nextSort = (last?.sort_order ?? -1) + 1;
  }

  const { data, error } = await supabase
    .from("services")
    .insert({
      title,
      price_cents,
      duration_minutes,
      wear_duration,
      maintenance_enabled: Boolean(json.maintenance_enabled),
      maintenance_price_cents:
        typeof json.maintenance_price_cents === "number"
          ? json.maintenance_price_cents
          : null,
      maintenance_duration_minutes:
        typeof json.maintenance_duration_minutes === "number"
          ? json.maintenance_duration_minutes
          : null,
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

  const json = await request.json();
  const id = typeof json.id === "string" ? json.id : "";
  if (!id) return NextResponse.json({ error: "id" }, { status: 400 });

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof json.title_pt === "string") {
    updates.title = await localizedFromPortuguese(json.title_pt);
  } else if (json.title) {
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
  if (json.wear_duration_pt === null) updates.wear_duration = null;
  else if (typeof json.wear_duration_pt === "string") {
    updates.wear_duration = json.wear_duration_pt.trim()
      ? await localizedFromPortuguese(json.wear_duration_pt)
      : null;
  } else if (json.wear_duration === null) updates.wear_duration = null;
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
  if (typeof json.sort_order === "number") updates.sort_order = json.sort_order;

  const { data, error } = await supabase
    .from("services")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "db" }, { status: 500 });
  return NextResponse.json({ item: data });
}