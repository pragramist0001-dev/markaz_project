"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, Eye, EyeOff, Terminal, ShieldCheck, ArrowRight } from "lucide-react";
import { API_BASE_URL, clearAdminSession, getAdminToken, setAdminSession } from "@/lib/api";
import { MatrixRain } from "@/components/MatrixRain";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    fetch(`${API_BASE_URL}/api/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then((res) => {
        if (res.ok) router.replace("/admin");
        else clearAdminSession();
      })
      .catch(() => {});
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token) {
        setAdminSession(data.token);
        router.replace("/admin");
      } else if (res.status === 401) {
        setError("Notöğri login yoki parol!");
      } else {
        setError(data?.error || `Server xatoligi (${res.status}). Qayta urinib köring.`);
      }
    } catch {
      setError("Server bilan ulanişda xatolik. Server işlab turganligini tekşiring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#020806] px-4 py-10 overflow-hidden">
      {/* Green Matrix Hacker Falling Code Background */}
      <MatrixRain />

      {/* Subtle radial vignette for crisp form readability */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(2,8,6,0.42)_0%,rgba(2,8,6,0.82)_100%)] pointer-events-none"
      />

      {/* Login Form Card */}
      <div className="relative z-10 max-w-md w-full bg-[#06110c]/88 backdrop-blur-xl rounded-2xl shadow-[0_0_50px_rgba(34,197,94,0.18)] p-8 border border-emerald-500/30 text-emerald-50">
        {/* Top Terminal Bar */}
        <div className="flex items-center justify-between pb-5 mb-6 border-b border-emerald-500/20">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
            <Terminal className="size-4" />
            <span>root@itcenter:~/admin</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
            <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            SECURE
          </div>
        </div>

        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center mb-4 p-1.5 rounded-2xl bg-white/95 shadow-md border border-emerald-400/30">
            <img
              src="/logo.jpg"
              alt="IT Center Surxondaryo"
              className="h-14 w-auto rounded-xl object-contain"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Admin Panel
          </h1>
          <p className="text-emerald-200/70 mt-1.5 text-sm">
            Boşqaruv tizimiga kiriş uçun maʼlumotlarni kiriting
          </p>
        </div>

        {error && (
          <div className="bg-red-500/15 text-red-300 p-3.5 rounded-xl mb-5 text-sm font-semibold border border-red-500/30 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-emerald-300/90 mb-2"
            >
              Login
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-emerald-400/70">
                <User className="size-4.5" />
              </div>
              <input
                id="username"
                type="text"
                required
                autoComplete="username"
                className="w-full h-12 pl-11 pr-4 bg-[#030b07]/90 border border-emerald-500/30 text-white placeholder:text-emerald-200/30 rounded-xl focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all font-mono text-sm"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-emerald-300/90 mb-2"
            >
              Parol
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-emerald-400/70">
                <Lock className="size-4.5" />
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                className="w-full h-12 pl-11 pr-12 bg-[#030b07]/90 border border-emerald-500/30 text-white placeholder:text-emerald-200/30 rounded-xl focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all font-mono text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-emerald-400/70 hover:text-emerald-300 transition-colors"
                aria-label={showPassword ? "Parolni yaşiriş" : "Parolni körsatiş"}
              >
                {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-black text-base shadow-[0_0_25px_rgba(34,197,94,0.35)] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <svg className="animate-spin size-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Tekşirilmoqda...
              </span>
            ) : (
              <>
                Tizimga kiriş <ArrowRight className="size-4.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-emerald-500/15 flex items-center justify-center gap-2 text-[11px] font-mono text-emerald-300/60">
          <ShieldCheck className="size-3.5 text-emerald-400" />
          <span>JWT himoyalangan ulaniş</span>
        </div>
      </div>
    </div>
  );
}
