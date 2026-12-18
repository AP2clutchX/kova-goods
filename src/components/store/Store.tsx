"use client";

import { CartProvider } from "./cart";
import { Shell } from "./Shell";
import type { Product } from "@/lib/types";

export function Store({
  products,
  stripeLive,
  children,
}: {
  products: Product[];
  stripeLive: boolean;
  children: React.ReactNode;
}) {
  return (
    <CartProvider products={products}>
      <Shell stripeLive={stripeLive}>{children}</Shell>
    </CartProvider>
  );
}
