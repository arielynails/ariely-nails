import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { createAdminSupabase } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ weekly: [], exceptions: [], offline: true });

  const [weekly, exceptions] = await Promise.all([
    supabase.from("weekly_availability").select("*").order("day_of_week"),
    supabase.from("availability_exceptions").select("*").order("exception_date"),
  ]);

  return NextResponse.json({
    weekly: weekly.data ?? [],
    exceptions: exceptions.data ?? [],
  });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const body = await request.json();
  if (!Array.isArray(body.weekly)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  for (const row of body.weekly) {
    const start =
      typeof row.start_time === "string" && row.start_time.length === 5
        ? `${row.start_time}:00`
        : row.start_time;
    const end =
      typeof row.end_time === "string" && row.end_time.length === 5
        ? `${row.end_time}:00`
        : row.end_time;
    const { error } = await supabase.from("weekly_availability").upsert(
      {
        day_of_week: row.day_of_week,
        start_time: start,
        end_time: end,
        slot_minutes: row.slot_minutes ?? 30,
        is_open: row.is_open,
      },
      { onConflict: "day_of_week" }
    );
    if (error) {
      return NextResponse.json({ error: "db", detail: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "supabase" }, { status: 503 });

  const body = await request.json();
  const { exception_date, is_closed, start_time, end_time, note } = body;
  if (!exception_date) return NextResponse.json({ error: "date" }, { status: 400 });

  const { error } = await supabase.from("availability_exceptions").upsert({
    exception_date,
    is_closed: is_closed ?? true,
    start_time: start_time ?? null,
    end_time: end_time ?? null,
    note: note ?? null,
  });

  if (error) return NextResponse.json({ error: "db" }, { status: 500 });
  return NextResponse.json({ ok: true });
}