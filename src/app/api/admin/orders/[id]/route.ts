import { isAdmin, unauthorized } from "@/lib/auth";
import { updateOrder } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    fulfillmentStatus?: unknown;
    trackingNumber?: unknown;
  };
  const order = await updateOrder(id, {
    fulfillmentStatus: typeof body.fulfillmentStatus === "string" ? body.fulfillmentStatus : undefined,
    trackingNumber: typeof body.trackingNumber === "string" ? body.trackingNumber : undefined,
  });
  if (!order) return Response.json({ error: "Order not found." }, { status: 404 });
  return Response.json({ order });
}
