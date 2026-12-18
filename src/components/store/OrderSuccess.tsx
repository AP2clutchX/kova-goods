"use client";

import Link from "next/link";
import { useEffect } from "react";
import { money, formatWhen } from "@/lib/money";
import type { Order } from "@/lib/types";
import { useCart } from "./cart";

export function OrderSuccess({ order, error }: { order: Order | null; error: string }) {
  const { removePurchased } = useCart();

  useEffect(() => {
    if (!order) return;
    removePurchased(order.items.map((item) => item.slug));
  }, [order, removePurchased]);

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl">We couldn’t confirm that order</h1>
        <p className="mt-4 text-sm leading-6 text-stone-600">{error || "The confirmation link is missing an order."}</p>
        <Link href="/track" className="mt-6 inline-block text-sm underline">Try tracking instead</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <p className="text-[11px] uppercase tracking-[0.22em] text-moss">{order.paymentMode === "stripe" ? "Payment received" : "Demo order saved"}</p>
      <h1 className="mt-3 font-display text-4xl">You’re in, {order.name.split(" ")[0] || "friend"}.</h1>
      <p className="mt-4 text-sm leading-6 text-stone-600">
        Order <span className="font-medium text-ink">{order.id}</span> is in the fulfillment queue. Save the ID with {order.email}. Track it any time — status starts at Processing.
      </p>
      <div className="mt-6 rounded-[2rem] border border-line bg-white p-5 text-sm">
        <p className="text-stone-500">{formatWhen(order.createdAt)} · {order.city ? `${order.city}, ${order.state}` : "US"}</p>
        <ul className="mt-3 space-y-1">
          {order.items.map((item) => (
            <li key={item.slug}>{item.qty} × {item.title}</li>
          ))}
        </ul>
        <p className="mt-3 font-medium">Total {money(order.totalCents)}</p>
        {order.paymentMode === "demo" && <p className="mt-2 text-stone-500">No card was charged. This is a test order for the admin dashboard.</p>}
      </div>
      <div className="mt-6 flex gap-4 text-sm">
        <Link href={`/track`} className="rounded-full bg-ink px-5 py-2.5 text-paper">Track order</Link>
        <Link href="/#shop" className="rounded-full border border-ink px-5 py-2.5">Keep shopping</Link>
      </div>
    </div>
  );
}
