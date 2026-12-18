import { findOrder } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { orderId?: unknown; email?: unknown };
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const email = typeof body.email === "string" ? body.email : "";
  if (!orderId.trim() || !email.trim()) {
    return Response.json({ error: "Order ID and email are both required." }, { status: 400 });
  }
  const order = await findOrder(orderId, email);
  if (!order) {
    return Response.json({ error: "No order matches that ID and email." }, { status: 404 });
  }
  return Response.json({
    order: {
      id: order.id,
      createdAt: order.createdAt,
      fulfillmentStatus: order.fulfillmentStatus,
      trackingNumber: order.trackingNumber,
      items: order.items.map((item) => ({ title: item.title, qty: item.qty })),
      totalCents: order.totalCents,
      paymentMode: order.paymentMode,
    },
  });
}
