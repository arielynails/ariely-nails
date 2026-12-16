"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { PolishesAdminTab, PortfolioAdminTab } from "@/components/admin/MediaAdminTabs";
import { useSiteDialog } from "@/components/SiteDialog";
import {
  formatDurationInput,
  formatEuroInput,
  parseDurationInput,
  parseEuroInput,
  snapDurationMinutes,
} from "@/lib/admin/field-format";
import { pickLocalized } from "@/lib/i18n/localized";
import { bookingOptionLabel } from "@/lib/service-options";
import type { Service } from "@/lib/types";
import type { LocalizedText } from "@/lib/types";

type AdminTab = "services" | "portfolio" | "polishes" | "schedule" | "appointments";

type ServiceRow = Service;

type WeeklyRow = {
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  is_open: boolean;
};

type AppointmentRow = {
  id: string;
  starts_at: string;
  ends_at?: string;
  client_name: string;
  client_phone: string;
  status: string;
  services?: { title: LocalizedText } | null;
  service_variant?: string;
};

const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function AdminDashboard() {
  const t = useTranslations("admin");
  const [tab, setTab] = useState<AdminTab>("services");
  const [offline, setOffline] = useState(false);

  return (
    <div className="safe-x safe-bottom flex min-h-screen w-full flex-col px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/" className="text-sm text-rose-deep hover:underline">
            ← Site
          </Link>
          <h1 className="text-2xl font-semibold text-rose-deep">{t("loginTitle")}</h1>
          {offline && <p className="mt-1 text-sm text-amber-700">{t("supabaseHint")}</p>}
        </div>
        <LogoutButton label={t("logout")} />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <TabButton active={tab === "services"} onClick={() => setTab("services")} label={t("services")} />
        <TabButton active={tab === "portfolio"} onClick={() => setTab("portfolio")} label={t("portfolio")} />
        <TabButton active={tab === "polishes"} onClick={() => setTab("polishes")} label={t("polishes")} />
        <TabButton active={tab === "schedule"} onClick={() => setTab("schedule")} label={t("schedule")} />
        <TabButton
          active={tab === "appointments"}
          onClick={() => setTab("appointments")}
          label={t("appointments")}
        />
      </div>

      {tab === "services" && (
        <ServicesTab
          labels={{
            add: t("add"),
            save: t("save"),
            delete: t("delete"),
            serviceName: t("serviceName"),
            priceEuro: t("priceEuro"),
            duration: t("duration"),
            wearDuration: t("wearDuration"),
            maintenanceSection: t("maintenanceSection"),
            maintenanceEnabled: t("maintenanceEnabled"),
            maintenancePrice: t("maintenancePrice"),
            maintenanceDuration: t("maintenanceDuration"),
            durationHint: t("durationHint"),
            serviceTranslateHint: t("serviceTranslateHint"),
            serviceOrderHint: t("serviceOrderHint"),
            moveUp: t("moveUp"),
            moveDown: t("moveDown"),
            savedOk: t("savedOk"),
            saveError: t("saveError"),
            confirmDelete: t("confirmDeleteService"),
            syncTranslations: t("syncTranslations"),
            syncTranslationsHint: t("syncTranslationsHint"),
            syncTranslationsDone: t("syncTranslationsDone"),
          }}
          onOffline={setOffline}
        />
      )}
      {tab === "portfolio" && <PortfolioAdminTab onOffline={setOffline} />}
      {tab === "polishes" && <PolishesAdminTab onOffline={setOffline} />}
      {tab === "schedule" && <ScheduleTab onOffline={setOffline} />}
      {tab === "appointments" && (
        <AppointmentsTab
          onOffline={setOffline}
          labels={{
            none: t("noAppointments"),
            confirm: t("confirmAppointment"),
            remove: t("removeAppointment"),
            statusPending: t("statusPending"),
            statusConfirmed: t("statusConfirmed"),
            confirmRemove: t("confirmDeleteAppointment"),
            service: t("appointmentService"),
          }}
        />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-full px-4 py-2.5 text-sm ${
        active ? "bg-rose-deep text-white" : "border border-blush"
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function LogoutButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.reload();
      }}
      className="rounded-lg border border-blush px-4 py-2 text-sm"
    >
      {label}
    </button>
  );
}

function ServicesTab({
  labels,
  onOffline,
}: {
  labels: {
    add: string;
    save: string;
    delete: string;
    serviceName: string;
    priceEuro: string;
    duration: string;
    wearDuration: string;
    maintenanceSection: string;
    maintenanceEnabled: string;
    maintenancePrice: string;
    maintenanceDuration: string;
    durationHint: string;
    serviceTranslateHint: string;
    serviceOrderHint: string;
    moveUp: string;
    moveDown: string;
    savedOk: string;
    saveError: string;
    confirmDelete: string;
    syncTranslations: string;
    syncTranslationsHint: string;
    syncTranslationsDone: string;
  };
  onOffline: (v: boolean) => void;
}) {
  const { confirm, alert } = useSiteDialog();
  const [syncing, setSyncing] = useState(false);
  const [services, setServices] = useState<ServiceRow[]>([]);

  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/services", { credentials: "same-origin" });
    const data = await res.json();
    if (!res.ok) {
      setLoadError(data.error === "unauthorized" ? "Sessão expirada. Entre de novo." : "Erro ao carregar.");
      setServices([]);
      return;
    }
    setLoadError(null);
    setServices(data.items ?? []);
    onOffline(Boolean(data.offline));
  }, [onOffline]);

  useEffect(() => {
    load();
  }, [load]);

  async function addService() {
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title_pt: "Novo serviço",
        price_cents: 1500,
        duration_minutes: 180,
      }),
    });
    if (!res.ok) {
      await alert(labels.saveError);
      return;
    }
    await alert(labels.savedOk);
    load();
  }

  async function saveService(
    id: string,
    payload: {
      name: string;
      priceEuro: number;
      durationMinutes: number;
      wearDurationText: string;
      maintenanceEnabled: boolean;
      maintenancePriceEuro: number | null;
      maintenanceDurationMinutes: number | null;
    }
  ) {
    const price_cents = Math.round(payload.priceEuro * 100);
    const wearTrim = payload.wearDurationText.trim();
    const res = await fetch("/api/admin/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        title_pt: payload.name,
        price_cents,
        duration_minutes: payload.durationMinutes,
        wear_duration_pt: wearTrim || null,
        maintenance_enabled: payload.maintenanceEnabled,
        maintenance_price_cents:
          payload.maintenanceEnabled && payload.maintenancePriceEuro != null
            ? Math.round(payload.maintenancePriceEuro * 100)
            : null,
        maintenance_duration_minutes:
          payload.maintenanceEnabled && payload.maintenanceDurationMinutes != null
            ? payload.maintenanceDurationMinutes
            : null,
      }),
    });
    if (!res.ok) {
      await alert(labels.saveError);
      return;
    }
    await alert(labels.savedOk);
    load();
  }

  async function deleteService(id: string) {
    if (!(await confirm(labels.confirmDelete))) return;
    await fetch("/api/admin/services", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  async function syncAllTranslations() {
    setSyncing(true);
    try {
      const res = await fetch("/api/admin/sync-translations", { method: "POST" });
      const data = (await res.json()) as {
        services?: number;
        polishes?: number;
        portfolio?: number;
        error?: string;
      };
      if (!res.ok) {
        await alert(labels.saveError);
        return;
      }
      await alert(
        labels.syncTranslationsDone
          .replace("{services}", String(data.services ?? 0))
          .replace("{polishes}", String(data.polishes ?? 0))
          .replace("{portfolio}", String(data.portfolio ?? 0))
      );
      await load();
    } finally {
      setSyncing(false);
    }
  }

  async function moveService(id: string, direction: -1 | 1) {
    const idx = services.findIndex((s) => s.id === id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= services.length) return;
    const ids = services.map((s) => s.id);
    const next = [...ids];
    [next[idx], next[target]] = [next[target], next[idx]];
    const res = await fetch("/api/admin/services/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next }),
    });
    if (!res.ok) {
      await alert(labels.saveError);
      return;
    }
    load();
  }

  return (
    <div className="grid w-full gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <div className="col-span-full flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={addService}
          className="w-fit rounded-xl bg-pink-strong px-4 py-2 text-sm font-semibold text-white"
        >
          {labels.add}
        </button>
        <button
          type="button"
          disabled={syncing}
          onClick={() => void syncAllTranslations()}
          className="w-fit rounded-xl border border-pink-muted bg-white px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {labels.syncTranslations}
        </button>
        <p className="text-xs leading-snug text-foreground/50">
          {labels.serviceOrderHint} {labels.syncTranslationsHint}
        </p>
      </div>
      {loadError && (
        <p className="col-span-full text-sm text-red-600">{loadError}</p>
      )}
      {!loadError && services.length === 0 && (
        <p className="col-span-full text-sm text-foreground/55">Nenhum serviço cadastrado.</p>
      )}
      {services.map((s, index) => (
        <ServiceEditor
          key={s.id}
          row={s}
          labels={labels}
          onSave={saveService}
          onDelete={deleteService}
          canMoveUp={index > 0}
          canMoveDown={index < services.length - 1}
          onMove={(dir) => moveService(s.id, dir)}
        />
      ))}
    </div>
  );
}

function ServiceEditor({
  row,
  labels,
  onSave,
  onDelete,
  canMoveUp,
  canMoveDown,
  onMove,
}: {
  row: ServiceRow;
  labels: {
    save: string;
    delete: string;
    serviceName: string;
    priceEuro: string;
    duration: string;
    wearDuration: string;
    maintenanceSection: string;
    maintenanceEnabled: string;
    maintenancePrice: string;
    maintenanceDuration: string;
    durationHint: string;
    serviceTranslateHint: string;
    moveUp: string;
    moveDown: string;
  };
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (direction: -1 | 1) => void;
  onSave: (
    id: string,
    payload: {
      name: string;
      priceEuro: number;
      durationMinutes: number;
      wearDurationText: string;
      maintenanceEnabled: boolean;
      maintenancePriceEuro: number | null;
      maintenanceDurationMinutes: number | null;
    }
  ) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState(() => pickLocalized(row.title, "pt"));
  const [priceEuro, setPriceEuro] = useState(() =>
    formatEuroInput(row.price_cents / 100)
  );
  const [durationText, setDurationText] = useState(() =>
    formatDurationInput(row.duration_minutes ?? 180)
  );
  const [wearDuration, setWearDuration] = useState(() =>
    row.wear_duration ? pickLocalized(row.wear_duration, "pt") : ""
  );
  const [maintenanceOn, setMaintenanceOn] = useState(() => Boolean(row.maintenance_enabled));
  const [maintPriceEuro, setMaintPriceEuro] = useState(() =>
    row.maintenance_price_cents != null
      ? formatEuroInput(row.maintenance_price_cents / 100)
      : ""
  );
  const [maintDurationText, setMaintDurationText] = useState(() =>
    row.maintenance_duration_minutes != null
      ? formatDurationInput(row.maintenance_duration_minutes)
      : "1:00"
  );

  useEffect(() => {
    setName(pickLocalized(row.title, "pt"));
    setPriceEuro(formatEuroInput(row.price_cents / 100));
    setDurationText(formatDurationInput(row.duration_minutes ?? 180));
    setWearDuration(row.wear_duration ? pickLocalized(row.wear_duration, "pt") : "");
    setMaintenanceOn(Boolean(row.maintenance_enabled));
    setMaintPriceEuro(
      row.maintenance_price_cents != null
        ? formatEuroInput(row.maintenance_price_cents / 100)
        : ""
    );
    setMaintDurationText(
      row.maintenance_duration_minutes != null
        ? formatDurationInput(row.maintenance_duration_minutes)
        : "1:00"
    );
  }, [row]);

  function handleSave() {
    const durationMinutes = snapDurationMinutes(parseDurationInput(durationText) || 180);
    const maintenanceDurationMinutes = maintenanceOn
      ? snapDurationMinutes(parseDurationInput(maintDurationText) || 60)
      : null;
    onSave(row.id, {
      name,
      priceEuro: parseEuroInput(priceEuro),
      durationMinutes,
      wearDurationText: wearDuration,
      maintenanceEnabled: maintenanceOn,
      maintenancePriceEuro: maintenanceOn ? parseEuroInput(maintPriceEuro) : null,
      maintenanceDurationMinutes,
    });
  }

  function blurDuration() {
    setDurationText(formatDurationInput(snapDurationMinutes(parseDurationInput(durationText) || 180)));
  }

  function blurMaintDuration() {
    setMaintDurationText(
      formatDurationInput(snapDurationMinutes(parseDurationInput(maintDurationText) || 60))
    );
  }

  function blurPrice() {
    setPriceEuro(formatEuroInput(parseEuroInput(priceEuro)));
  }

  function blurMaintPrice() {
    setMaintPriceEuro(formatEuroInput(parseEuroInput(maintPriceEuro)));
  }

  return (
    <div className="rounded-xl border border-pink-muted bg-white/80 p-4 backdrop-blur-sm">
      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!canMoveUp}
          className="rounded-lg border border-pink-muted px-2.5 py-1 text-xs disabled:opacity-35"
          onClick={() => onMove(-1)}
        >
          ↑ {labels.moveUp}
        </button>
        <button
          type="button"
          disabled={!canMoveDown}
          className="rounded-lg border border-pink-muted px-2.5 py-1 text-xs disabled:opacity-35"
          onClick={() => onMove(1)}
        >
          ↓ {labels.moveDown}
        </button>
      </div>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">{labels.serviceName}</span>
        <input
          className="rounded-lg border border-pink-muted px-3 py-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <span className="text-xs leading-snug text-foreground/50">
          {labels.serviceTranslateHint}
        </span>
      </label>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">{labels.priceEuro}</span>
          <input
            type="text"
            inputMode="decimal"
            className="rounded-lg border border-pink-muted px-3 py-2"
            value={priceEuro}
            placeholder="15,00"
            onChange={(e) => setPriceEuro(e.target.value)}
            onBlur={blurPrice}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">{labels.duration}</span>
          <input
            type="text"
            inputMode="numeric"
            className="rounded-lg border border-pink-muted px-3 py-2"
            value={durationText}
            placeholder={labels.durationHint}
            onChange={(e) => setDurationText(e.target.value)}
            onBlur={blurDuration}
          />
        </label>
      </div>
      <label className="mt-3 grid gap-1 text-sm">
        <span className="font-medium">{labels.wearDuration}</span>
        <input
          className="rounded-lg border border-pink-muted px-3 py-2"
          placeholder="Ex.: 2–3 semanas"
          value={wearDuration}
          onChange={(e) => setWearDuration(e.target.value)}
        />
      </label>

      <div className="mt-4 rounded-lg border border-dashed border-pink-muted/80 bg-pink-soft/30 p-3">
        <p className="text-sm font-medium text-foreground">{labels.maintenanceSection}</p>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={maintenanceOn}
            onChange={(e) => setMaintenanceOn(e.target.checked)}
          />
          {labels.maintenanceEnabled}
        </label>
        {maintenanceOn && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{labels.maintenancePrice}</span>
              <input
                type="text"
                inputMode="decimal"
                className="rounded-lg border border-pink-muted px-3 py-2"
                value={maintPriceEuro}
                placeholder="15,00"
                onChange={(e) => setMaintPriceEuro(e.target.value)}
                onBlur={blurMaintPrice}
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{labels.maintenanceDuration}</span>
              <input
                type="text"
                inputMode="numeric"
                className="rounded-lg border border-pink-muted px-3 py-2"
                value={maintDurationText}
                placeholder="1:00"
                onChange={(e) => setMaintDurationText(e.target.value)}
                onBlur={blurMaintDuration}
              />
            </label>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-lg bg-pink-strong px-4 py-2 text-sm font-medium text-white"
          onClick={handleSave}
        >
          {labels.save}
        </button>
        <button
          type="button"
          className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          onClick={() => onDelete(row.id)}
        >
          {labels.delete}
        </button>
      </div>
    </div>
  );
}

function ScheduleTab({ onOffline }: { onOffline: (v: boolean) => void }) {
  const t = useTranslations("admin");
  const { alert } = useSiteDialog();
  const [weekly, setWeekly] = useState<WeeklyRow[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/schedule");
    const data = await res.json();
    setWeekly(data.weekly ?? []);
    onOffline(Boolean(data.offline));
  }, [onOffline]);

  useEffect(() => {
    load();
  }, [load]);

  const [blockDate, setBlockDate] = useState("");

  async function save() {
    const res = await fetch("/api/admin/schedule", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekly }),
    });
    if (!res.ok) {
      await alert(t("saveError"));
      return;
    }
    await alert(t("scheduleSaved"));
    load();
  }

  async function blockDay() {
    if (!blockDate) return;
    await fetch("/api/admin/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exception_date: blockDate, is_closed: true }),
    });
    setBlockDate("");
    await alert(t("dayBlocked"));
  }

  return (
    <div className="w-full max-w-none space-y-4">
      <div className="overflow-hidden rounded-2xl border border-blush bg-card/80 shadow-sm">
        <div className="hidden border-b border-blush/80 bg-pink-soft/40 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-foreground/55 sm:grid sm:grid-cols-[4.5rem_7rem_minmax(0,1fr)_minmax(0,1fr)] sm:gap-4">
          <span>Dia</span>
          <span>Aberto</span>
          <span>Início</span>
          <span>Fim</span>
        </div>
        {weekly.map((row, idx) => (
          <div
            key={row.day_of_week}
            className="border-b border-blush/60 px-4 py-3 last:border-b-0 sm:grid sm:grid-cols-[4.5rem_7rem_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-4"
          >
            <span className="font-medium text-foreground">{dayNames[row.day_of_week]}</span>
            <label className="mt-2 flex items-center gap-2 text-sm sm:mt-0">
              <input
                type="checkbox"
                checked={row.is_open}
                onChange={(e) => {
                  const copy = [...weekly];
                  copy[idx] = { ...row, is_open: e.target.checked };
                  setWeekly(copy);
                }}
              />
              Aberto
            </label>
            <input
              type="time"
              className="mt-2 w-full max-w-xs rounded-lg border border-blush bg-white px-3 py-2 text-sm sm:mt-0"
              value={row.start_time.slice(0, 5)}
              onChange={(e) => {
                const copy = [...weekly];
                copy[idx] = { ...row, start_time: e.target.value };
                setWeekly(copy);
              }}
            />
            <input
              type="time"
              className="mt-2 w-full max-w-xs rounded-lg border border-blush bg-white px-3 py-2 text-sm sm:mt-0"
              value={row.end_time.slice(0, 5)}
              onChange={(e) => {
                const copy = [...weekly];
                copy[idx] = { ...row, end_time: e.target.value };
                setWeekly(copy);
              }}
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={save}
        className="w-fit rounded-xl bg-rose-deep px-4 py-2 text-sm font-semibold text-white"
      >
        {t("save")}
      </button>

      <div className="rounded-2xl border border-dashed border-blush bg-card/50 p-4 sm:max-w-xl">
        <p className="text-sm font-medium">Bloquear um dia (folga / sem atendimento)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            type="date"
            className="rounded border border-blush px-2 py-1 text-sm"
            value={blockDate}
            onChange={(e) => setBlockDate(e.target.value)}
          />
          <button
            type="button"
            onClick={blockDay}
            className="rounded-lg border border-blush px-3 py-1 text-sm"
          >
            Bloquear
          </button>
        </div>
      </div>
    </div>
  );
}

function AppointmentsTab({
  onOffline,
  labels,
}: {
  onOffline: (v: boolean) => void;
  labels: {
    none: string;
    confirm: string;
    remove: string;
    statusPending: string;
    statusConfirmed: string;
    confirmRemove: string;
    service: string;
  };
}) {
  const { confirm } = useSiteDialog();
  const [items, setItems] = useState<AppointmentRow[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/appointments");
    const data = await res.json();
    setItems(data.items ?? []);
    onOffline(Boolean(data.offline));
  }, [onOffline]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: "pending" | "confirmed") {
    await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  async function remove(id: string) {
    if (!(await confirm(labels.confirmRemove))) return;
    await fetch("/api/admin/appointments", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  return (
    <ul className="grid w-full gap-3 lg:grid-cols-2 2xl:grid-cols-3">
      {items.length === 0 && (
        <li className="col-span-full text-sm text-foreground/60">{labels.none}</li>
      )}
      {items.map((a) => {
        const serviceName = a.services?.title
          ? bookingOptionLabel(
              {
                id: "",
                title: a.services.title,
                price_cents: 0,
                duration_minutes: 0,
                sort_order: 0,
                is_active: true,
              },
              a.service_variant === "maintenance" ? "maintenance" : "primary",
              "pt"
            )
          : null;
        const start = new Date(a.starts_at);
        const end = a.ends_at ? new Date(a.ends_at) : null;
        const timeLabel = end
          ? `${start.toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })} – ${end.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}`
          : start.toLocaleString("pt-PT");

        return (
          <li key={a.id} className="rounded-2xl border border-blush bg-card p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{a.client_name}</p>
                <p className="text-foreground/70">{a.client_phone}</p>
                <p className="mt-1 text-foreground/85">{timeLabel}</p>
                {serviceName && (
                  <p className="mt-0.5 text-xs text-foreground/60">
                    {labels.service}: {serviceName}
                  </p>
                )}
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  a.status === "confirmed"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-900"
                }`}
              >
                {a.status === "confirmed" ? labels.statusConfirmed : labels.statusPending}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {a.status !== "confirmed" && (
                <button
                  type="button"
                  className="rounded-lg bg-pink-strong px-3 py-1.5 text-xs font-medium text-white"
                  onClick={() => setStatus(a.id, "confirmed")}
                >
                  {labels.confirm}
                </button>
              )}
              <button
                type="button"
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                onClick={() => remove(a.id)}
              >
                {labels.remove}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}