import type {
  LocalizedText,
  PolishColor,
  PortfolioItem,
  Service,
  WeeklyAvailability,
} from "@/lib/types";

export const fallbackServices: Service[] = [
  {
    id: "1",
    title: {
      pt: "Esmaltação semipermanente",
      en: "Semi-permanent polish",
      es: "Esmaltado semipermanente",
      fr: "Vernis semi-permanent",
    },
    price_cents: 1500,
    duration_minutes: 180,
    wear_duration: {
      pt: "2–3 semanas",
      en: "2–3 weeks",
      es: "2–3 semanas",
      fr: "2–3 semaines",
    },
    maintenance_enabled: true,
    maintenance_price_cents: 1000,
    maintenance_duration_minutes: 60,
    sort_order: 1,
    is_active: true,
  },
  {
    id: "2",
    title: {
      pt: "Semipermanente com reforço",
      en: "Semi-permanent with reinforcement",
      es: "Semipermanente con refuerzo",
      fr: "Semi-permanent avec renfort",
    },
    price_cents: 2000,
    duration_minutes: 180,
    sort_order: 2,
    is_active: true,
  },
  {
    id: "3",
    title: {
      pt: "Unhas acrílicas",
      en: "Acrylic nails",
      es: "Uñas acrílicas",
      fr: "Ongles acryliques",
    },
    price_cents: 2000,
    duration_minutes: 180,
    sort_order: 3,
    is_active: true,
  },
  {
    id: "4",
    title: {
      pt: "Soft gel",
      en: "Soft gel",
      es: "Soft gel",
      fr: "Soft gel",
    },
    price_cents: 3000,
    duration_minutes: 180,
    sort_order: 4,
    is_active: true,
  },
  {
    id: "5",
    title: {
      pt: "Molde dual form",
      en: "Dual form mold",
      es: "Molde dual form",
      fr: "Moule dual form",
    },
    price_cents: 3500,
    duration_minutes: 180,
    sort_order: 5,
    is_active: true,
  },
  {
    id: "8",
    title: {
      pt: "Reforço com gel",
      en: "Gel reinforcement",
      es: "Refuerzo con gel",
      fr: "Renfort gel",
    },
    price_cents: 1000,
    duration_minutes: 60,
    sort_order: 8,
    is_active: true,
  },
  {
    id: "9",
    title: {
      pt: "Reforço com acrílico",
      en: "Acrylic reinforcement",
      es: "Refuerzo con acrílico",
      fr: "Renfort acrylique",
    },
    price_cents: 1500,
    duration_minutes: 60,
    sort_order: 9,
    is_active: true,
  },
];

export const fallbackWeekly: WeeklyAvailability[] = [
  { day_of_week: 0, start_time: "00:00", end_time: "00:00", slot_minutes: 60, is_open: false },
  { day_of_week: 1, start_time: "09:00", end_time: "18:00", slot_minutes: 60, is_open: true },
  { day_of_week: 2, start_time: "09:00", end_time: "18:00", slot_minutes: 60, is_open: true },
  { day_of_week: 3, start_time: "09:00", end_time: "18:00", slot_minutes: 60, is_open: true },
  { day_of_week: 4, start_time: "09:00", end_time: "18:00", slot_minutes: 60, is_open: true },
  { day_of_week: 5, start_time: "09:00", end_time: "18:00", slot_minutes: 60, is_open: true },
  { day_of_week: 6, start_time: "10:00", end_time: "14:00", slot_minutes: 60, is_open: true },
];

export const fallbackPortfolio: PortfolioItem[] = [];
export const fallbackPolishes: PolishColor[] = [];

export function emptyLocalized(): LocalizedText {
  return { pt: "", en: "", es: "", fr: "" };
}