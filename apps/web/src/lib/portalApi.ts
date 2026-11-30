import { API_BASE_URL } from "@/lib/api";

export function getPortalToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("portal_token");
}

export function setPortalSession(token: string, user: any) {
  if (typeof window === "undefined") return;
  localStorage.setItem("portal_token", token);
  localStorage.setItem("portal_user", JSON.stringify(user));
}

export function clearPortalSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("portal_token");
  localStorage.removeItem("portal_user");
}

export async function portalFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getPortalToken();
  if (!token) {
    throw new Error("Tizimga kirish talab qilinadi");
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
    throw new Error(data.error || "Rasmni yuklashda xatolik");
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
