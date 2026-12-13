import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { isAdminAuthenticated } from "@/lib/admin/session";
import { locales, type Locale } from "@/lib/types";

async function AdminGate() {
  const authed = await isAdminAuthenticated();
  if (!authed) return <AdminLogin />;
  return <AdminDashboard />;
}

export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!locales.includes(localeParam as Locale)) redirect("/");
  setRequestLocale(localeParam);

  return (
    <Suspense fallback={<p className="p-8 text-sm text-foreground/50">…</p>}>
      <AdminGate />
    </Suspense>
  );
}