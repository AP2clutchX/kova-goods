import { CheckoutError, startStripeCheckout } from "@/lib/checkout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { items?: unknown; promo?: unknown };
    const result = await startStripeCheckout(
      request,
      Array.isArray(body.items) ? body.items : [],
      typeof body.promo === "string" ? body.promo : "",
    );
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start Stripe checkout.";
    const status = error instanceof CheckoutError ? 400 : 500;
    return Response.json({ error: message }, { status });
  }
}
