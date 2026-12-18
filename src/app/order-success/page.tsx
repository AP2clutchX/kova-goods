import type { Metadata } from "next";
import { OrderSuccess } from "@/components/store/OrderSuccess";
import { CheckoutError, fulfillStripeSession } from "@/lib/checkout";
import { getOrder } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order confirmed", robots: { index: false, follow: false } };

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; order?: string }>;
}) {
  const params = await searchParams;
  try {
    if (params.session_id) {
      const order = await fulfillStripeSession(params.session_id);
      return <OrderSuccess order={order} error="" />;
    }
    if (params.order) {
      const order = await getOrder(params.order);
      if (!order) return <OrderSuccess order={null} error="That order ID isn't in the book." />;
      return <OrderSuccess order={order} error="" />;
    }
    return <OrderSuccess order={null} error="Open this page from checkout so we know which order to show." />;
  } catch (error) {
    const message = error instanceof CheckoutError || error instanceof Error ? error.message : "Could not confirm the payment.";
    return <OrderSuccess order={null} error={message} />;
  }
}
