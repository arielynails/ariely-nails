export const locales = ["pt", "en", "es", "fr"] as const;
export type Locale = (typeof locales)[number];

export type LocalizedText = Record<Locale, string>;

export type ServiceVariantKind = "primary" | "maintenance";

export type Service = {
  id: string;
  title: LocalizedText;
  price_cents: number;
  duration_minutes: number;
  wear_duration?: LocalizedText | null;
  maintenance_enabled?: boolean;
  maintenance_price_cents?: number | null;
  maintenance_duration_minutes?: number | null;
  sort_order: number;
  is_active: boolean;
};

export type BookedInterval = {
  start: string;
  end: string;
};

export type PortfolioItem = {
  id: string;
  image_path: string;
  caption: LocalizedText | null;
  sort_order: number;
};

export type PolishColor = {
  id: string;
  name: LocalizedText;
  polish_image_path: string;
  nail_image_path: string;
  sort_order: number;
};

export type WeeklyAvailability = {
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  is_open: boolean;
};

export type AvailabilityException = {
  exception_date: string;
  is_closed: boolean;
  start_time: string | null;
  end_time: string | null;
};

export type TimeSlot = {
  start: string;
  end: string;
};