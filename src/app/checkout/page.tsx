import type { Metadata } from "next";
import { CheckoutView } from "@/components/store/CheckoutView";
import { stripeLive } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string; now?: string; qty?: string }>;
}) {
  const params = await searchParams;
  return (
    <CheckoutView
      stripeLive={stripeLive()}
      canceled={params.canceled === "1"}
      now={params.now}
      qty={params.qty}
    />
  );
}
