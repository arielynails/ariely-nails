"use client";

import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ptBR, enUS, es, fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BOOKING_HORIZON_DAYS } from "@/lib/scheduling";
import {
  bookingOptionLabel,
  listBookableOptions,
  parseServiceOptionId,
} from "@/lib/service-options";
import type { Locale, Service, TimeSlot } from "@/lib/types";
import { useSiteDialog } from "@/components/SiteDialog";
import { touchBtnPrimaryClass, touchFieldClass, touchIconBtnClass } from "@/lib/ui-classes";

const dateLocales = { pt: ptBR, en: enUS, es, fr };
const weekdayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export function BookingSection({ services }: { services: Service[] }) {
  const t = useTranslations("booking");
  const { alert: showAlert } = useSiteDialog();
  const locale = useLocale() as Locale;
  const dfLocale = dateLocales[locale] ?? ptBR;

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const bookableOptions = useMemo(() => listBookableOptions(services), [services]);
  const [serviceOptionId, setServiceOptionId] = useState(
    () => bookableOptions[0]?.optionId ?? ""
  );

  useEffect(() => {
    if (!bookableOptions.some((o) => o.optionId === serviceOptionId)) {
      setServiceOptionId(bookableOptions[0]?.optionId ?? "");
    }
  }, [bookableOptions, serviceOptionId]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const bookingPanelRef = useRef<HTMLDivElement>(null);
  const [slotsEnabled, setSlotsEnabled] = useState(false);

  const today = startOfDay(new Date());
  const maxDate = addDays(today, BOOKING_HORIZON_DAYS);

  const loadSlots = useCallback(async () => {
    if (!serviceOptionId) {
      setSlots([]);
      setLoadingSlots(false);
      return;
    }
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/availability?serviceId=${encodeURIComponent(serviceOptionId)}`
      );
      const data = (await res.json()) as { slots: TimeSlot[] };
      setSlots(data.slots ?? []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [serviceOptionId]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSlotsEnabled(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setSlotsEnabled(true);
      },
      { rootMargin: "320px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!slotsEnabled) return;
    void loadSlots();
  }, [slotsEnabled, loadSlots]);

  useEffect(() => {
    setSelectedDay(null);
    setSelectedSlot(null);
  }, [serviceOptionId]);

  useEffect(() => {
    if (!selectedDay || !bookingPanelRef.current) return;
    bookingPanelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedDay]);

  const slotsByDay = useMemo(() => {
    const map = new Map<string, TimeSlot[]>();
    for (const s of slots) {
      const key = format(parseISO(s.start), "yyyy-MM-dd");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    }
    for (const [, list] of map) {
      list.sort((a, b) => a.start.localeCompare(b.start));
    }
    return map;
  }, [slots]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [viewMonth]);

  function dayKey(date: Date) {
    return format(date, "yyyy-MM-dd");
  }

  function canNavigatePrev() {
    return isAfter(startOfMonth(viewMonth), startOfMonth(today));
  }

  function canNavigateNext() {
    const next = startOfMonth(addMonths(viewMonth, 1));
    return !isAfter(next, startOfMonth(maxDate));
  }

  function isSelectable(date: Date) {
    const key = dayKey(date);
    if (isBefore(date, today) && !isSameDay(date, today)) return false;
    if (isAfter(date, maxDate)) return false;
    return (slotsByDay.get(key)?.length ?? 0) > 0;
  }

  const slotsForDay = selectedDay ? (slotsByDay.get(selectedDay) ?? []) : [];

  function closePanel() {
    setSelectedDay(null);
    setSelectedSlot(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlot || !serviceOptionId) return;
    const { serviceId, variant } = parseServiceOptionId(serviceOptionId);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          serviceVariant: variant,
          startsAt: selectedSlot,
          clientName: name,
          clientPhone: phone,
          notes,
          locale,
        }),
      });
      if (res.ok) {
        setName("");
        setPhone("");
        setNotes("");
        setSelectedSlot(null);
        await loadSlots();
        await showAlert(t("success"));
      } else {
        await showAlert(t("error"));
      }
    } catch {
      await showAlert(t("error"));
    } finally {
      setSubmitting(false);
    }
  }

  const selectedDateLabel =
    selectedDay &&
    format(parseISO(`${selectedDay}T12:00:00`), "EEEE, d MMMM", { locale: dfLocale });

  return (
    <div
      ref={sectionRef}
      className="grid w-full gap-6 lg:grid-cols-[minmax(0,25rem)_minmax(280px,22rem)] lg:items-start lg:justify-center lg:gap-10"
    >
      <div className="mx-auto w-full max-w-md space-y-4 lg:mx-0 lg:max-w-none">
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-foreground">{t("service")}</span>
          <select
            className={touchFieldClass}
            value={serviceOptionId}
            onChange={(e) => setServiceOptionId(e.target.value)}
            required
          >
            {bookableOptions.map((o) => (
              <option key={o.optionId} value={o.optionId}>
                {bookingOptionLabel(o.service, o.variant, locale)}
              </option>
            ))}
          </select>
          <span className="text-xs leading-snug text-foreground/55">{t("pickService")}</span>
        </label>

        <div className="rounded-xl border border-pink-muted/80 bg-white/65 p-4 shadow-sm backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between gap-1">
            <button
              type="button"
              aria-label={t("prevMonth")}
              disabled={!canNavigatePrev() || !serviceOptionId}
              className={`${touchIconBtnClass} hover:bg-pink-soft`}
              onClick={() => setViewMonth((m) => addMonths(m, -1))}
            >
              <ChevronLeft size={22} />
            </button>
            <p className="text-sm font-medium capitalize text-foreground">
              {format(viewMonth, "MMMM yyyy", { locale: dfLocale })}
            </p>
            <button
              type="button"
              aria-label={t("nextMonth")}
              disabled={!canNavigateNext() || !serviceOptionId}
              className={`${touchIconBtnClass} hover:bg-pink-soft`}
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <p className="mb-3 text-xs leading-snug text-foreground/55">{t("calendarHint")}</p>

          <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-foreground/45 sm:text-xs">
            {weekdayKeys.map((k) => (
              <div key={k} className="py-1">
                {t(`weekdays.${k}`)}
              </div>
            ))}
          </div>

          {!slotsEnabled || loadingSlots ? (
            <p className="py-8 text-center text-xs text-foreground/50">{t("loading")}</p>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((date) => {
                const key = dayKey(date);
                const inMonth = isSameMonth(date, viewMonth);
                const selectable = Boolean(serviceOptionId) && isSelectable(date);
                const selected = selectedDay === key;
                const hasSlots = (slotsByDay.get(key)?.length ?? 0) > 0;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!selectable}
                    onClick={() => {
                      setSelectedDay(key);
                      setSelectedSlot(null);
                    }}
                    className={[
                      "relative flex h-11 w-full flex-col items-center justify-center rounded-lg text-sm transition active:scale-95 md:h-10 md:text-sm",
                      !inMonth && "text-foreground/25",
                      inMonth && !hasSlots && "text-foreground/30",
                      selectable &&
                        !selected &&
                        "bg-pink-soft font-medium text-foreground hover:bg-pink-muted",
                      selected && "bg-pink-strong font-semibold text-white shadow-sm",
                      !selectable && "cursor-default",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {format(date, "d")}
                    {isToday(date) && inMonth && (
                      <span
                        className={`absolute bottom-0.5 h-0.5 w-0.5 rounded-full sm:bottom-1 sm:h-1 sm:w-1 ${
                          selected ? "bg-white" : "bg-pink-strong"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <p className="mt-3 text-[11px] text-foreground/45 sm:text-xs">{t("horizon")}</p>
        </div>
      </div>

      <div ref={bookingPanelRef} className="scroll-mt-24 lg:sticky lg:top-28">
        {!selectedDay ? (
          <div className="rounded-2xl border border-dashed border-pink-muted bg-pink-soft/40 px-6 py-12 text-center md:py-14">
            <p className="text-base text-foreground/60">{t("pickDay")}</p>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="rounded-xl border border-pink-muted/80 bg-white/65 p-4 shadow-sm backdrop-blur-md md:p-5"
          >
            <div className="mb-4 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-pink-strong">{t("selectedDate")}</p>
                <p className="mt-0.5 truncate capitalize text-sm font-medium text-foreground">
                  {selectedDateLabel}
                </p>
              </div>
              <button
                type="button"
                aria-label={t("close")}
                className={`${touchIconBtnClass} shrink-0 text-foreground/50 hover:bg-pink-soft`}
                onClick={closePanel}
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-3">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-foreground">{t("time")}</span>
                {slotsForDay.length ? (
                  <select
                    className={touchFieldClass}
                    value={selectedSlot ?? ""}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      {t("timePlaceholder")}
                    </option>
                    {slotsForDay.map((s) => (
                      <option key={s.start} value={s.start}>
                        {format(parseISO(s.start), "HH:mm")}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-foreground/55">{t("noSlots")}</p>
                )}
              </label>

              <label className="grid gap-1 text-sm">
                <span className="font-medium text-foreground">{t("name")}</span>
                <input
                  required
                  className={touchFieldClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="grid gap-1 text-sm">
                <span className="font-medium text-foreground">{t("phone")}</span>
                <input
                  required
                  type="tel"
                  className={touchFieldClass}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>

              <label className="grid gap-1 text-sm">
                <span className="font-medium text-foreground">{t("notes")}</span>
                <textarea
                  className={`${touchFieldClass} min-h-[4.5rem] resize-none`}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedSlot}
              className={`${touchBtnPrimaryClass} mt-4`}
            >
              {t("submit")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}