import {
  addDays,
  addMinutes,
  format,
  isAfter,
  isBefore,
  parseISO,
  setHours,
  setMinutes,
  startOfDay,
} from "date-fns";
import type {
  AvailabilityException,
  BookedInterval,
  TimeSlot,
  WeeklyAvailability,
} from "@/lib/types";

const BOOKING_HORIZON_DAYS = 30;
/** Inícios a cada 30 min (permite serviços de 1:30, 2:30, etc.). */
const SLOT_STEP_MINUTES = 30;

function parseTimeOnDate(date: Date, time: string): Date {
  const [h, m] = time.split(":").map(Number);
  return setMinutes(setHours(date, h), m ?? 0);
}

function dayWindow(
  date: Date,
  weekly: WeeklyAvailability[],
  exceptions: AvailabilityException[]
): { start: Date; end: Date } | null {
  const dateKey = format(date, "yyyy-MM-dd");
  const exc = exceptions.find((e) => e.exception_date === dateKey);
  if (exc?.is_closed) return null;

  const dow = date.getDay();
  const base = weekly.find((w) => w.day_of_week === dow);
  if (!base?.is_open && !exc) return null;

  if (exc && !exc.is_closed && exc.start_time && exc.end_time) {
    return {
      start: parseTimeOnDate(date, exc.start_time),
      end: parseTimeOnDate(date, exc.end_time),
    };
  }

  if (!base?.is_open) return null;
  return {
    start: parseTimeOnDate(date, base.start_time),
    end: parseTimeOnDate(date, base.end_time),
  };
}

function intervalsOverlap(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date
): boolean {
  return isBefore(startA, endB) && isAfter(endA, startB);
}

/** Reservas que ocupam parte deste dia (não só as que começam nesta data). */
function bookingsOverlappingDay(day: Date, booked: BookedInterval[]): BookedInterval[] {
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);

  return booked.filter((b) => {
    const bStart = parseISO(b.start);
    const bEnd = parseISO(b.end);
    if (!isBefore(bStart, bEnd)) return false;
    return isBefore(bStart, dayEnd) && isAfter(bEnd, dayStart);
  });
}

function freeGaps(
  window: { start: Date; end: Date },
  dayBookings: BookedInterval[]
): { start: Date; end: Date }[] {
  const sorted = [...dayBookings].sort(
    (a, b) => parseISO(a.start).getTime() - parseISO(b.start).getTime()
  );
  const gaps: { start: Date; end: Date }[] = [];
  let cursor = window.start;

  for (const b of sorted) {
    const bStart = parseISO(b.start);
    const bEnd = parseISO(b.end);
    const clipStart = isBefore(bStart, window.start) ? window.start : bStart;
    const clipEnd = isAfter(bEnd, window.end) ? window.end : bEnd;
    if (!isBefore(clipStart, clipEnd)) continue;

    if (isAfter(clipStart, cursor)) {
      gaps.push({ start: cursor, end: clipStart });
    }
    if (isAfter(clipEnd, cursor)) cursor = clipEnd;
  }

  if (isBefore(cursor, window.end)) {
    gaps.push({ start: cursor, end: window.end });
  }

  return gaps;
}

function alignToStep(date: Date, stepMinutes: number): Date {
  const d = new Date(date);
  d.setSeconds(0, 0);
  d.setMilliseconds(0);
  const total = d.getHours() * 60 + d.getMinutes();
  const aligned = Math.ceil(total / stepMinutes) * stepMinutes;
  d.setHours(Math.floor(aligned / 60), aligned % 60, 0, 0);
  return d;
}

function addCandidatesInRange(
  candidates: Map<number, Date>,
  rangeStart: Date,
  rangeEnd: Date,
  durationMinutes: number,
  windowEnd: Date,
  stepMinutes: number
) {
  let cursor = alignToStep(rangeStart, stepMinutes);
  if (isBefore(cursor, rangeStart)) {
    cursor = addMinutes(cursor, stepMinutes);
  }

  for (; ; cursor = addMinutes(cursor, stepMinutes)) {
    const serviceEnd = addMinutes(cursor, durationMinutes);
    if (isAfter(serviceEnd, windowEnd)) break;
    if (isAfter(serviceEnd, rangeEnd)) break;
    if (isBefore(cursor, rangeStart)) continue;
    candidates.set(cursor.getTime(), new Date(cursor));
  }
}

function candidateStarts(
  window: { start: Date; end: Date },
  durationMinutes: number,
  dayBookings: BookedInterval[]
): Date[] {
  const candidates = new Map<number, Date>();
  const gaps =
    dayBookings.length === 0
      ? [{ start: window.start, end: window.end }]
      : freeGaps(window, dayBookings);

  for (const gap of gaps) {
    addCandidatesInRange(
      candidates,
      gap.start,
      gap.end,
      durationMinutes,
      window.end,
      SLOT_STEP_MINUTES
    );
  }

  return [...candidates.values()].sort((a, b) => a.getTime() - b.getTime());
}

function isFree(
  start: Date,
  durationMinutes: number,
  dayBookings: BookedInterval[]
): boolean {
  const end = addMinutes(start, durationMinutes);
  for (const b of dayBookings) {
    const bStart = parseISO(b.start);
    const bEnd = parseISO(b.end);
    if (!isBefore(bStart, bEnd)) continue;
    if (intervalsOverlap(start, end, bStart, bEnd)) {
      return false;
    }
  }
  return true;
}

export function generateAvailableSlots(
  weekly: WeeklyAvailability[],
  exceptions: AvailabilityException[],
  booked: BookedInterval[],
  serviceDurationMinutes: number,
  now = new Date()
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const duration = Math.max(15, serviceDurationMinutes);
  const horizonEnd = addDays(startOfDay(now), BOOKING_HORIZON_DAYS);

  for (let d = 0; d <= BOOKING_HORIZON_DAYS; d++) {
    const day = addDays(startOfDay(now), d);
    if (isAfter(day, horizonEnd)) break;

    const window = dayWindow(day, weekly, exceptions);
    if (!window) continue;

    const dayBookings = bookingsOverlappingDay(day, booked);
    const starts = candidateStarts(window, duration, dayBookings);

    for (const start of starts) {
      const end = addMinutes(start, duration);
      if (isBefore(end, now) || isBefore(start, now)) continue;
      if (!isFree(start, duration, dayBookings)) continue;

      slots.push({ start: start.toISOString(), end: end.toISOString() });
    }
  }

  return slots;
}

export function slotsOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return intervalsOverlap(
    parseISO(startA),
    parseISO(endA),
    parseISO(startB),
    parseISO(endB)
  );
}

export { BOOKING_HORIZON_DAYS };