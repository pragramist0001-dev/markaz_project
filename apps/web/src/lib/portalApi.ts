import { API_BASE_URL, getLocalDayKey } from "@/lib/api";

export function getPortalToken(): string | null {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("portal_token");
  if (!token) return null;
  const loginDay = localStorage.getItem("portal_login_day");
  if (loginDay && loginDay !== getLocalDayKey()) {
    clearPortalSession();
    return null;
  }
  return token;
}

export function setPortalSession(token: string, user: any) {
  if (typeof window === "undefined") return;
  localStorage.setItem("portal_token", token);
  localStorage.setItem("portal_user", JSON.stringify(user));
  localStorage.setItem("portal_login_day", getLocalDayKey());
}

export function clearPortalSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("portal_token");
  localStorage.removeItem("portal_user");
  localStorage.removeItem("portal_login_day");
}

export async function portalFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getPortalToken();
  if (!token) {
    throw new Error("Tizimga kiriş talab qilinadi");
  }

  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${token}`);
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (res.status === 401) {
    clearPortalSession();
    if (typeof window !== "undefined") {
      window.location.href = "/jobs/auth";
    }
    throw new Error("Sessiya muddati tugagan");
  }

  return res;
}

export async function uploadPortalImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await portalFetch("/api/jobs-portal/upload", {
    method: "POST",
    body: fd,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Rasmni yuklaşda xatolik");
  }
  return data.url as string;
}

export function safeJsonParse<T>(val: any, fallback: T): T {
  if (Array.isArray(val)) return val as unknown as T;
  if (typeof val !== "string" || !val.trim()) return fallback;
  try {
    return JSON.parse(val) ?? fallback;
  } catch {
    return fallback;
  }
}
