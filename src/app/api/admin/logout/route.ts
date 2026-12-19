import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/auth";

/** Real sign-out: clears the admin cookie. No auth check needed — clearing a
    cookie that is not set is a harmless no-op. */
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
