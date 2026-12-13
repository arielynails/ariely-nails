import { addDays, startOfDay } from "date-fns";
import { NextResponse } from "next/server";
import {
  getAvailabilityExceptions,
  getBookedIntervals,
  getServices,
  getWeeklyAvailability,
} from "@/lib/data/queries";
import { generateAvailableSlots } from "@/lib/scheduling";
import { parseServiceOptionId, resolveServiceBooking } from "@/lib/service-options";

export async function GET(request: Request) {
  const optionId = new URL(request.url).searchParams.get("serviceId");
  if (!optionId) {
    return NextResponse.json({ error: "serviceId" }, { status: 400 });
  }

  const { serviceId, variant } = parseServiceOptionId(optionId);
  const services = await getServices();
  const service = services.find((s) => s.id === serviceId);
  if (!service) {
    return NextResponse.json({ error: "service" }, { status: 404 });
  }

  let duration: number;
  try {
    duration = resolveServiceBooking(service, variant).duration_minutes;
  } catch {
    return NextResponse.json({ error: "service" }, { status: 404 });
  }

  const now = new Date();
  const [weekly, exceptions, booked] = await Promise.all([
    getWeeklyAvailability(),
    getAvailabilityExceptions(),
    getBookedIntervals(now, addDays(startOfDay(now), 31)),
  ]);

  const slots = generateAvailableSlots(
    weekly,
    exceptions,
    booked,
    duration,
    now
  );
  return NextResponse.json({ slots, durationMinutes: duration });
}