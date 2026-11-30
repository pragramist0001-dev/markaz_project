"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Code2,
  Building2,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import { getPortalToken, portalFetch, setPortalSession } from "@/lib/portalApi";
import { JobsHeader } from "@/components/jobs/JobsHeader";
import { JobsFooter } from "@/components/jobs/JobsFooter";

function JobsAuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode = searchParams.get("mode") === "login" ? "login" : "register";
  const initialRole =
    searchParams.get("role") === "employer" ? "employer" : "developer";

  const [mode, setMode] = useState<"register" | "login">(initialMode);
  const [role, setRole] = useState<"developer" | "employer">(initialRole);

  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getPortalToken()) return;
    portalFetch("/api/jobs-portal/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          router.replace(
            d.user.role === "employer" ? "/jobs/employer" : "/jobs/developer"
          );
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "register"
          ? "/api/jobs-portal/register"
          : "/api/jobs-portal/login";
      const payload =
        mode === "register"
          ? { role, fullName, companyName, phone, email, password }
          : { email, password };

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        throw new Error(data.error || "Xatolik yuz berdi");
      }

      setPortalSession(data.token, data.user);
      router.push(
        data.user.role === "employer" ? "/jobs/employer" : "/jobs/developer"
      );
    } catch (err: any) {
      setError(err.message || "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center py-12 px-4">
      <div className="max-w-lg w-full bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Mode Switcher */}
        <div className="grid grid-cols-2 bg-secondary p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`py-2.5 rounded-lg text-sm font-bold transition-colors ${
              mode === "register"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Ro&apos;yxatdan o&apos;tish
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`py-2.5 rounded-lg text-sm font-bold transition-colors ${
              mode === "login"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Kabinetga kirish
          </button>
        </div>

        <h1 className="text-2xl font-black text-foreground mb-1">
          {mode === "register"
            ? "Maqsadingizni tanlang"
            : "TechJobs kabinetiga kirish"}
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          {mode === "register"
            ? "Ishlamoqchimisiz yoki jamoangizga dasturchi qidiryapsizmi?"
            : "Email va parolingizni kiriting"}
        </p>

        {/* Role Selector (When registering) */}
        {mode === "register" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setRole("developer")}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                role === "developer"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40"
              }`}
            >
              <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2.5">
                <Code2 className="size-5" />
              </div>
              <div className="font-extrabold text-sm text-foreground">
                Ishlamoqchiman
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Dasturchi / Bitiruvchi (CV)
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRole("employer")}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                role === "employer"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40"
              }`}
            >
              <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2.5">
                <Building2 className="size-5" />
              </div>
              <div className="font-extrabold text-sm text-foreground">
                Dasturchi kerak
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Kompaniya / Ish beruvchi
              </div>
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">
                  Ism Familiya *
                </label>
                <div className="relative">
                  <User className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ali Valiyev"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              {role === "employer" && (
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">
                    Kompaniya nomi *
                  </label>
                  <div className="relative">
                    <Building2 className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Masalan: SurxonTech MCHJ"
                      className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">
                  Telefon raqam
                </label>
                <div className="relative">
                  <Phone className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">
              Email *
            </label>
            <div className="relative">
              <Mail className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">
              Parol *
            </label>
            <div className="relative">
              <Lock className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kamida 4 ta belgi"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                {mode === "register" ? "Kabinet yaratish" : "Kirish"}{" "}
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function JobsAuthPage() {
  return (
    <div className="min-h-screen flex flex-col bg-secondary/20">
      <JobsHeader />
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        }
      >
        <JobsAuthInner />
      </Suspense>
      <JobsFooter />
    </div>
  );
}
