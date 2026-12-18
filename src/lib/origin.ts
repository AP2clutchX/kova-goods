type HeaderStore = { get(name: string): string | null };

export function configuredOrigin(): string {
  const configured =
    process.env.PUBLIC_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "";
  return configured.replace(/\/$/, "");
}

export function publicOriginFromHeaders(headerStore: HeaderStore): string {
  const configured = configuredOrigin();
  if (configured) return configured;
  const hostHeader = headerStore.get("x-forwarded-host") || headerStore.get("host") || "localhost:3000";
  const host = hostHeader.split(",")[0]?.trim() || "localhost:3000";
  const protoHeader = headerStore.get("x-forwarded-proto") || "";
  const forwarded = protoHeader.split(",")[0]?.trim();
  const proto = forwarded || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export function absoluteUrl(origin: string, path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
