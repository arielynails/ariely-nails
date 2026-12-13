"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";

export function AdminLogin() {
  const t = useTranslations("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(false);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) window.location.reload();
    else setError(true);
  }

  return (
    <div className="safe-x safe-bottom mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4">
      <Link href="/" className="mb-8 text-sm text-rose-deep hover:underline">
        ← Ariely Nails
      </Link>
      <h1 className="text-2xl font-semibold text-rose-deep">{t("loginTitle")}</h1>
      <form onSubmit={onSubmit} className="mt-6 grid gap-4 rounded-2xl border border-blush bg-card p-6">
        <label className="grid gap-2 text-sm font-medium">
          {t("password")}
          <input
            type="password"
            className="min-h-12 rounded-xl border border-blush px-4 py-3 text-base"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="text-sm text-red-600">Senha incorreta.</p>}
        <button
          type="submit"
          disabled={loading}
          className="min-h-12 rounded-xl bg-rose-deep text-base font-semibold text-white disabled:opacity-50"
        >
          {t("login")}
        </button>
        <p className="text-xs text-foreground/55">{t("supabaseHint")}</p>
      </form>
    </div>
  );
}