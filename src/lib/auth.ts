import { cookies } from "next/headers";
export const ADMIN_COOKIE = "vyora_admin";
export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === "authenticated";
}
export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "";
}
