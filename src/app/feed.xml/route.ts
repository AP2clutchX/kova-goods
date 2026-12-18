import { listProducts } from "@/lib/db";
import { absoluteUrl, publicOriginFromHeaders, xmlEscape } from "@/lib/origin";
import { FREE_SHIPPING_CENTS, SHIPPING_CENTS } from "@/lib/pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function price(cents: number): string {
  return `${(cents / 100).toFixed(2)} USD`;
}

export async function GET(request: Request) {
  const origin = publicOriginFromHeaders(request.headers);
  const products = await listProducts(true);
  const items = products
    .map((product) => {
      const shippingCents = product.priceCents >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
      const service = shippingCents === 0 ? "Free express" : "Standard";
      const description = (product.description || product.blurb).replace(/\s+/g, " ").trim().slice(0, 5000);
      return `    <item>
      <g:id>${xmlEscape(product.slug)}</g:id>
      <g:title>${xmlEscape(product.title.slice(0, 150))}</g:title>
      <g:description>${xmlEscape(description)}</g:description>
      <g:link>${xmlEscape(absoluteUrl(origin, `/product/${product.slug}`))}</g:link>
      <g:image_link>${xmlEscape(absoluteUrl(origin, product.image))}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${price(product.priceCents)}</g:price>
      <g:brand>Kova Goods</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>false</g:identifier_exists>
      <g:product_type>${xmlEscape(product.category)}</g:product_type>
      <g:shipping>
        <g:country>US</g:country>
        <g:service>${service}</g:service>
        <g:price>${price(shippingCents)}</g:price>
      </g:shipping>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Kova Goods</title>
    <link>${xmlEscape(origin)}</link>
    <description>Home, kitchen, and daily upgrades from Kova Goods.</description>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
