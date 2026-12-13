import { NextResponse } from "next/server";
import { setAdminSession, verifyAdminPassword } from "@/lib/admin/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const password = typeof body.password === "string" ? body.password : "";
  if (!(await verifyAdminPassword(password))) {
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }
  await setAdminSession();
  return NextResponse.json({ ok: true });
}