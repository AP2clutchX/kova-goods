import { CheckoutError, placeDemoOrder } from "@/lib/checkout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const order = await placeDemoOrder(body);
    return Response.json({ ok: true, orderId: order.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not place the order.";
    const status = error instanceof CheckoutError ? 400 : 500;
    return Response.json({ error: message }, { status });
  }
}
