import { NextRequest, NextResponse } from "next/server";

function getRuntimeBackendUrl(): string {
  return (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:5000"
  ).replace(/\/$/, "");
}

/**
 * Proxies incoming Next.js /api/* and /uploads/* requests to the Express backend
 * using runtime environment variables (works identically on local, Docker, K8s, or VPS).
 */
export async function proxyToBackend(
  req: NextRequest,
  prefix: "api" | "uploads",
  segments: string[]
): Promise<NextResponse> {
  const safePath = segments.map((s) => encodeURIComponent(s)).join("/");
  const targetUrl = `${getRuntimeBackendUrl()}/${prefix}/${safePath}${req.nextUrl.search}`;

  const forwardHeaders = new Headers();
  const passThrough = [
    "authorization",
    "content-type",
    "accept",
    "origin",
    "cookie",
    "user-agent",
    "x-real-ip",
    "x-forwarded-for",
    "x-forwarded-proto",
  ];
  for (const name of passThrough) {
    const val = req.headers.get(name);
    if (val) forwardHeaders.set(name, val);
  }

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host) {
    forwardHeaders.set("x-forwarded-host", host);
  }

  const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
  const body = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body: body && body.byteLength > 0 ? body : undefined,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();
    const copyResHeaders = [
      "content-type",
      "cache-control",
      "pragma",
      "expires",
      "etag",
      "last-modified",
      "content-disposition",
      "ratelimit-limit",
      "ratelimit-remaining",
      "retry-after",
    ];
    for (const h of copyResHeaders) {
      const val = upstream.headers.get(h);
      if (val) responseHeaders.set(h, val);
    }

    const resBody = await upstream.arrayBuffer();
    return new NextResponse(resBody, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upstream unreachable";
    return NextResponse.json(
      {
        error: "Backend API bilan ulanib bölmadi",
        detail: message,
      },
      { status: 502 }
    );
  }
}
