import { parseISO } from "date-fns";
import {
  fallbackPolishes,
  fallbackPortfolio,
  fallbackServices,
  fallbackWeekly,
} from "@/lib/data/fallback";
import { createAdminSupabase, createServerSupabase } from "@/lib/supabase/server";
import type {
  AvailabilityException,
  PolishColor,
  PortfolioItem,
  Service,
  WeeklyAvailability,
} from "@/lib/types";

export async function getServices(): Promise<Service[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return fallbackServices;

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  if (error || !data?.length) return fallbackServices;
  return data as Service[];
}

export async function getPortfolio(): Promise<PortfolioItem[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return fallbackPortfolio;

  const { data } = await supabase
    .from("portfolio_items")
    .select("id, image_path, caption, sort_order")
    .eq("is_active", true)
    .order("sort_order");

  return (data as PortfolioItem[]) ?? fallbackPortfolio;
}

export async function getPolishes(): Promise<PolishColor[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return fallbackPolishes;

  const { data } = await supabase
    .from("polish_colors")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (data as PolishColor[]) ?? fallbackPolishes;
}

export async function getWeeklyAvailability(): Promise<WeeklyAvailability[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return fallbackWeekly;

  const { data } = await supabase.from("weekly_availability").select("*");
  return (data as WeeklyAvailability[]) ?? fallbackWeekly;
}

export async function getAvailabilityExceptions(): Promise<AvailabilityException[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];

  const { data } = await supabase.from("availability_exceptions").select("*");
  return (data as AvailabilityException[]) ?? [];
}

export async function getBookedIntervals(
  from: Date,
  to: Date
): Promise<{ start: string; end: string }[]> {
  const admin = createAdminSupabase();
  const supabase = admin ?? (await createServerSupabase());
  if (!supabase) return [];

  const { data } = await supabase
    .from("appointments")
    .select("starts_at, ends_at")
    .neq("status", "cancelled")
    .lt("starts_at", to.toISOString())
    .gt("ends_at", from.toISOString());

  const intervals: { start: string; end: string }[] = [];
  for (const r of data ?? []) {
    const start = r.starts_at as string;
    const end = r.ends_at as string;
    if (!start || !end) continue;
    if (parseISO(end) <= parseISO(start)) continue;
    intervals.push({ start, end });
  }
  return intervals;
}

export { storagePublicUrl } from "@/lib/storage-url";