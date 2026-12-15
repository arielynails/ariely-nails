"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { useSiteDialog } from "@/components/SiteDialog";
import { polishColorLabel } from "@/lib/i18n/localized";
import { storagePublicUrl } from "@/lib/storage-url";
import type { LocalizedText } from "@/lib/types";

async function uploadFile(bucket: "portfolio" | "polishes", file: File) {
  const form = new FormData();
  form.append("file", file);
  form.append("bucket", bucket);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  if (!res.ok) throw new Error("upload");
  const data = (await res.json()) as { path: string };
  return data.path;
}

function PortfolioRow({
  id,
  imagePath,
  deleteLabel,
  confirmDelete,
  onDeleted,
}: {
  id: string;
  imagePath: string;
  deleteLabel: string;
  confirmDelete: string;
  onDeleted: () => void;
}) {
  const { confirm } = useSiteDialog();
  const src = storagePublicUrl(imagePath) ?? imagePath;

  async function remove() {
    if (!(await confirm(confirmDelete))) return;
    await fetch("/api/admin/portfolio", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    onDeleted();
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-pink-muted bg-white/80 p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
      <span className="min-w-0 truncate text-xs text-foreground/60">{imagePath}</span>
      <button
        type="button"
        className="w-full rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
        onClick={remove}
      >
        {deleteLabel}
      </button>
    </li>
  );
}

export function PortfolioAdminTab({ onOffline }: { onOffline: (v: boolean) => void }) {
  const t = useTranslations("admin");
  const { alert } = useSiteDialog();
  const [items, setItems] = useState<{ id: string; image_path: string }[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/portfolio");
    const data = await res.json();
    setItems(data.items ?? []);
    onOffline(Boolean(data.offline));
  }, [onOffline]);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    if (!file) return;
    setBusy(true);
    try {
      const path = await uploadFile("portfolio", file);
      const res = await fetch("/api/admin/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_path: path }),
      });
      if (!res.ok) {
        await alert(t("saveError"));
        return;
      }
      setFile(null);
      await alert(t("savedOk"));
      load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid w-full gap-4">
      <p className="text-sm text-foreground/70">{t("portfolio")}</p>
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <button
        type="button"
        disabled={!file || busy}
        onClick={add}
        className="w-fit rounded-xl bg-pink-strong px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {t("add")}
      </button>
      <ul className="grid w-full gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {items.map((i) => (
          <PortfolioRow
            key={i.id}
            id={i.id}
            imagePath={i.image_path}
            deleteLabel={t("delete")}
            confirmDelete={t("confirmDeletePhoto")}
            onDeleted={load}
          />
        ))}
      </ul>
    </div>
  );
}

type PolishRow = {
  id: string;
  name: LocalizedText;
  polish_image_path: string;
  nail_image_path: string;
};

export function PolishesAdminTab({ onOffline }: { onOffline: (v: boolean) => void }) {
  const t = useTranslations("admin");
  const { confirm, alert } = useSiteDialog();
  const [items, setItems] = useState<PolishRow[]>([]);
  const [colorName, setColorName] = useState("");
  const [polishFile, setPolishFile] = useState<File | null>(null);
  const [nailFile, setNailFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/polishes");
    const data = await res.json();
    setItems(data.items ?? []);
    onOffline(Boolean(data.offline));
  }, [onOffline]);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    if (!polishFile || !nailFile || !colorName.trim()) return;
    setBusy(true);
    try {
      const polish_path = await uploadFile("polishes", polishFile);
      const nail_path = await uploadFile("polishes", nailFile);
      const res = await fetch("/api/admin/polishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: colorName.trim(),
          polish_image_path: polish_path,
          nail_image_path: nail_path,
        }),
      });
      if (!res.ok) {
        await alert(t("saveError"));
        return;
      }
      setColorName("");
      setPolishFile(null);
      setNailFile(null);
      await alert(t("savedOk"));
      load();
    } finally {
      setBusy(false);
    }
  }

  async function saveName(id: string, name: string) {
    if (!name.trim()) return;
    const res = await fetch("/api/admin/polishes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: name.trim() }),
    });
    if (!res.ok) {
      await alert(t("saveError"));
      return;
    }
    await alert(t("savedOk"));
    load();
  }

  async function remove(id: string) {
    if (!(await confirm(t("confirmDeleteColor")))) return;
    await fetch("/api/admin/polishes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  return (
    <div className="grid w-full gap-6">
      <div className="rounded-xl border border-dashed border-pink-muted bg-white/60 p-4">
        <p className="mb-3 text-sm font-medium text-foreground">{t("add")} cor</p>
        <label className="mb-3 grid gap-1 text-sm">
          <span>{t("colorName")}</span>
          <input
            className="rounded-lg border border-pink-muted px-3 py-2"
            placeholder="Ex.: Verde Brilhante"
            value={colorName}
            onChange={(e) => setColorName(e.target.value)}
          />
        </label>
        <label className="mb-2 block text-sm">
          {t("polishBottle")}
          <input
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-sm"
            onChange={(e) => setPolishFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <label className="mb-3 block text-sm">
          {t("polishNail")}
          <input
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-sm"
            onChange={(e) => setNailFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <button
          type="button"
          disabled={!polishFile || !nailFile || !colorName.trim() || busy}
          onClick={add}
          className="rounded-xl bg-pink-strong px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {t("add")}
        </button>
      </div>

      <div className="grid w-full gap-3 lg:grid-cols-2 xl:grid-cols-3">
        <p className="col-span-full text-sm font-medium text-foreground">Cores cadastradas</p>
        {items.length === 0 && (
          <p className="col-span-full text-sm text-foreground/55">Nenhuma cor ainda.</p>
        )}
        {items.map((item) => (
          <PolishRowEditor
            key={item.id}
            item={item}
            onSave={saveName}
            onDelete={remove}
            labels={{ save: t("save"), delete: t("delete"), colorName: t("colorName") }}
          />
        ))}
      </div>
    </div>
  );
}

function PolishRowEditor({
  item,
  onSave,
  onDelete,
  labels,
}: {
  item: PolishRow;
  onSave: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  labels: { save: string; delete: string; colorName: string };
}) {
  const [name, setName] = useState(() => polishColorLabel(item.name, "pt"));

  useEffect(() => {
    setName(polishColorLabel(item.name, "pt"));
  }, [item]);

  return (
    <div className="rounded-xl border border-pink-muted bg-white/80 p-4">
      <label className="grid gap-1 text-sm">
        <span className="font-medium">{labels.colorName}</span>
        <input
          className="rounded-lg border border-pink-muted px-3 py-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-lg bg-pink-strong px-3 py-1.5 text-sm text-white"
          onClick={() => onSave(item.id, name)}
        >
          {labels.save}
        </button>
        <button
          type="button"
          className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600"
          onClick={() => onDelete(item.id)}
        >
          {labels.delete}
        </button>
      </div>
    </div>
  );
}