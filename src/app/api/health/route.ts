import { countProducts } from "@/lib/db";
import { stripeLive } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const products = await countProducts();
  return Response.json({ ok: true, products, stripe: stripeLive() });
}
