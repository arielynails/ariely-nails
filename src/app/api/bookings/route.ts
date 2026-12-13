import { addDays, addMinutes, parseISO, startOfDay } from "date-fns";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAvailabilityExceptions,
  getBookedIntervals,
  getServices,
  getWeeklyAvailability,
} from "@/lib/data/queries";
import { BOOKING_HORIZON_DAYS, generateAvailableSlots } from "@/lib/scheduling";
import {
  bookingOptionLabel,
  parseServiceOptionId,
  resolveServiceBooking,
} from "@/lib/service-options";
import { createAdminSupabase } from "@/lib/supabase/server";
import { notifyTelegramBooking } from "@/lib/telegram/notify";
import type { Locale } from "@/lib/types";

const bodySchema = z.object({
  serviceId: z.string().min(1),
  serviceVariant: z.enum(["primary", "maintenance"]).optional(),
  startsAt: z.string().min(10),
  clientName: z.string().min(2).max(120),
  clientPhone: z.string().min(6).max(40),
  notes: z.string().max(500).optional(),
  locale: z.enum(["pt", "en", "es", "fr"]),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const {
    serviceId: rawServiceId,
    serviceVariant: explicitVariant,
    startsAt,
    clientName,
    clientPhone,
    notes,
    locale,
  } = parsed.data;

  const fromOption = parseServiceOptionId(rawServiceId);
  const serviceId = fromOption.serviceId;
  const variant = explicitVariant ?? fromOption.variant;

  const start = parseISO(startsAt);
  const now = new Date();
  const horizon = addDays(startOfDay(now), BOOKING_HORIZON_DAYS);
  if (start < now || start > horizon) {
    return NextResponse.json({ error: "out_of_range" }, { status: 400 });
  }

  const [weekly, exceptions, booked, services] = await Promise.all([
    getWeeklyAvailability(),
    getAvailabilityExceptions(),
    getBookedIntervals(now, horizon),
    getServices(),
  ]);

  const service = services.find((s) => s.id === serviceId);
  if (!service) {
    return NextResponse.json({ error: "service" }, { status: 400 });
  }

  let duration: number;
  try {
    duration = resolveServiceBooking(service, variant).duration_minutes;
  } catch {
    return NextResponse.json({ error: "service" }, { status: 400 });
  }

  const allowed = generateAvailableSlots(
    weekly,
    exceptions,
    booked,
    duration,
    now
  );
  if (!allowed.some((s) => s.start === start.toISOString())) {
    return NextResponse.json({ error: "slot_taken" }, { status: 409 });
  }

  const endsAt = addMinutes(start, duration);

  const supabase = createAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      service_id: serviceId,
      service_variant: variant,
      starts_at: start.toISOString(),
      ends_at: endsAt.toISOString(),
      client_name: clientName,
      client_phone: clientPhone,
      notes: notes ?? null,
      locale,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "db" }, { status: 500 });
  }

  await notifyTelegramBooking({
    clientName,
    clientPhone,
    serviceTitle: bookingOptionLabel(service, variant, locale as Locale),
    startsAt: start.toISOString(),
    locale,
    notes,
  });

  return NextResponse.json({ id: data.id });
}