import { isAdmin, stripeLive } from "@/lib/auth";
import { listMessages, listOrders, listProducts, listSubscribers, stats } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return Response.json({ authed: false });
  const [summary, orders, products, messages, subscribers] = await Promise.all([
    stats(),
    listOrders(),
    listProducts(false),
    listMessages(),
    listSubscribers(),
  ]);
  return Response.json({
    authed: true,
    stripeLive: stripeLive(),
    stats: summary,
    orders,
    products,
    messages,
    subscribers,
  });
}
