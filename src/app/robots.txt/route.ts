import { absoluteUrl, publicOriginFromHeaders } from "@/lib/origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = publicOriginFromHeaders(request.headers);
  const body = `User-agent: *
Allow: /

Sitemap: ${absoluteUrl(origin, "/sitemap.xml")}
`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
