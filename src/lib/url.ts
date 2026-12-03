/**
 * Resolves the canonical public base URL without hardcoding localhost in production.
 * Server components and route handlers can pass request headers; client components
 * fall back to window.location.origin.
 */
export function getBaseUrl(headersLike?: { get(name: string): string | null } | null): string {
  const envUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");

  if (headersLike) {
    const host = headersLike.get("x-forwarded-host") || headersLike.get("host");
    if (host) {
      const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
      const proto = headersLike.get("x-forwarded-proto") || (isLocal ? "http" : "https");
      return `${proto}://${host}`;
    }
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }

  return "http://localhost:3000";
}

