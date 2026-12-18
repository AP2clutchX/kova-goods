import { isAdmin, unauthorized } from "@/lib/auth";
import { updateProduct } from "@/lib/db";
import { BUNDLED_IMAGES, CATEGORIES } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function dollars(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export async function PATCH(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!(await isAdmin())) return unauthorized();
  const { slug } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const priceCents = dollars(body.price);
  const compareAtCents = dollars(body.compareAt);
  const supplierCostCents = dollars(body.supplierCost);
  if (priceCents == null || priceCents <= 0 || compareAtCents == null || supplierCostCents == null) {
    return Response.json({ error: "Enter valid prices." }, { status: 400 });
  }
  const category = typeof body.category === "string" ? body.category.trim() : "";
  if (category && !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return Response.json({ error: "Pick a category." }, { status: 400 });
  }
  const allowed = new Set<string>(BUNDLED_IMAGES.map((image) => image.src));
  const requested = typeof body.image === "string" ? body.image : "";
  const product = await updateProduct(decodeURIComponent(slug), {
    title: typeof body.title === "string" ? body.title : undefined,
    category: category || undefined,
    priceCents,
    compareAtCents,
    supplierCostCents,
    active: typeof body.active === "boolean" ? body.active : undefined,
    image: allowed.has(requested) ? requested : undefined,
  });
  if (!product) return Response.json({ error: "Product not found." }, { status: 404 });
  return Response.json({ product });
}
