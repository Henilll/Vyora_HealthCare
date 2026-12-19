"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    setBusy(false);
    if (!res.ok) { const d = await res.json().catch(() => ({})); setError(d.error || "Login failed."); return; }
    router.push("/admin"); router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-4 py-16 font-body text-ink">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-lg" aria-label="Vyora Clinical Solution — home">
            <Image src="/images/brand/vyora-logo.webp" alt="Vyora Clinical Solution logo" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl object-cover" />
            <span className="text-left leading-tight">
              <span className="block font-heading text-xl font-extrabold text-navy">Vyora</span>
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted">Clinical Solution</span>
            </span>
          </Link>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h1 className="font-heading text-2xl font-extrabold text-navy">Admin sign in</h1>
          <p className="mt-2 text-sm text-muted">Owner-only area. The password is set by the ADMIN_PASSWORD environment variable — it is not hardcoded in the source.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className="text-sm font-semibold text-navy">Admin password</label>
              <div className="relative mt-1">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-line bg-white px-3 py-2.5 pr-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted hover:bg-mist hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
                </button>
              </div>
            </div>

            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 font-bold text-white transition-colors hover:bg-navyLight disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {busy ? "Signing in…" : "Sign In"}
            </button>

            <p className="text-center text-xs text-muted">Demo admin — use the password in .env.local</p>
          </form>
        </div>

        <p className="mt-4 text-center text-sm text-muted">
          <Link href="/" className="font-semibold text-navy underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded">← Back to the hospital site</Link>
        </p>
      </div>
    </div>
  );
}
