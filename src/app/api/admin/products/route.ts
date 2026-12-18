import { isAdmin, unauthorized } from "@/lib/auth";
import { createProduct } from "@/lib/db";
import { BUNDLED_IMAGES, CATEGORIES, type Product } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function dollars(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const priceCents = dollars(body.price);
  const compareAtCents = dollars(body.compareAt);
  const supplierCostCents = dollars(body.supplierCost);
  if (!title) return Response.json({ error: "Title is required." }, { status: 400 });
  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return Response.json({ error: "Pick a category." }, { status: 400 });
  }
  if (priceCents == null || priceCents <= 0 || compareAtCents == null || supplierCostCents == null) {
    return Response.json({ error: "Enter valid prices." }, { status: 400 });
  }
  const allowed = new Set<string>(BUNDLED_IMAGES.map((image) => image.src));
  const requested = typeof body.image === "string" ? body.image : "";
  const image = allowed.has(requested) ? requested : BUNDLED_IMAGES[0].src;
  const benefits =
    typeof body.benefits === "string"
      ? body.benefits
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 8)
      : [];
  const product: Product = {
    slug: title,
    title,
    category,
    priceCents,
    compareAtCents,
    supplierCostCents,
    blurb: typeof body.blurb === "string" && body.blurb.trim() ? body.blurb.trim() : title,
    description:
      typeof body.description === "string" && body.description.trim()
        ? body.description.trim()
        : "A new Kova Goods dropshipping product.",
    benefits: benefits.length ? benefits : ["Ready to ship from your supplier"],
    specs: [{ label: "Fulfillment", value: "Dropshipped to the customer" }],
    image,
    images: [image],
    rating: 5,
    reviewCount: 0,
    cjUrl: `https://cjdropshipping.com/search.html?searchValue=${encodeURIComponent(title)}`,
    aliUrl: `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(title)}`,
    active: true,
    sortOrder: 0,
  };
  const created = await createProduct(product);
  return Response.json({ product: created });
}
