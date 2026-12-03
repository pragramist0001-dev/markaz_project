export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/$/, "");

/**
 * Resolves an image path stored in the DB into a loadable URL.
 * - Normalizes any local dev http://localhost:5000/uploads/... or http://127.0.0.1:5000/uploads/...
 * - Prefixes API_BASE_URL for /uploads/... (empty string uses same-origin Next.js/Nginx proxy)
 * - Preserves static /logo.jpg, /hero1.jpg and external https://... URLs
 */
export function resolveImageUrl(
  url?: string | null,
  fallback: string = ""
): string {
  if (!url || !url.trim()) return fallback;
  const trimmed = url.trim();
  const localUploadMatch = trimmed.match(
    /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/uploads\/.+)$/
  );
  if (localUploadMatch) {
    return `${API_BASE_URL}${localUploadMatch[1]}`;
  }
  if (trimmed.startsWith("/uploads/")) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}

export class AdminAuthError extends Error {
  constructor(message = "Sessiya muddati tugagan. Qaytadan kiring.") {
    super(message);
    this.name = "AdminAuthError";
  }
}

export function getLocalDayKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tashkent",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function setAdminSession(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("admin_token", token);
  localStorage.setItem("admin_login_day", getLocalDayKey());
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("admin_token");
  if (!token) return null;
  const loginDay = localStorage.getItem("admin_login_day");
  if (loginDay && loginDay !== getLocalDayKey()) {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_login_day");
    return null;
  }
  return token;
}

export function clearAdminSession() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_login_day");
    if (!window.location.pathname.startsWith("/admin/login")) {
      window.location.href = "/admin/login";
    }
  }
}

export async function adminFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getAdminToken();
  if (!token) {
    clearAdminSession();
    throw new AdminAuthError();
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
    clearAdminSession();
    throw new AdminAuthError();
  }

  return res;
}

export async function uploadAdminImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);

  const res = await adminFetch("/api/upload", {
    method: "POST",
    body: fd,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Rasmni yuklaşda xatolik yuz berdi");
  }
  return data.url as string;
}
