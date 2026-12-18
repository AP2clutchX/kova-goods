import { listProducts } from "@/lib/db";
import { absoluteUrl, publicOriginFromHeaders, xmlEscape } from "@/lib/origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGES = ["/", "/track", "/shipping", "/returns", "/privacy", "/terms"];

export async function GET(request: Request) {
  const origin = publicOriginFromHeaders(request.headers);
  const products = await listProducts(true);
  const paths = [...PAGES, ...products.map((product) => `/product/${product.slug}`)];
  const urls = paths
    .map((path) => `  <url><loc>${xmlEscape(absoluteUrl(origin, path))}</loc></url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
