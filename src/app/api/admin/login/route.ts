import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminPassword } from "@/lib/auth";
export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  const expected = adminPassword();
  if (!expected) return NextResponse.json({ error: "Admin login is not configured. Set ADMIN_PASSWORD in .env.local." }, { status: 500 });
  if (typeof password !== "string" || password !== expected) return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "authenticated", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return res;
}
