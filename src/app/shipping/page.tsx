import type { Metadata } from "next";
import { Article } from "@/components/store/ui";

export const metadata: Metadata = { title: "Shipping policy" };

export default function ShippingPage() {
  return (
    <Article title="Shipping policy">
      <p>Kova Goods currently ships to residential and commercial street addresses across the United States.</p>
      <p>Orders are processed within 1–2 business days. Standard tracked US delivery takes 6–10 business days.</p>
      <p>Orders of $50 or more (after discounts and promo codes) ship free. Orders under $50 have a flat $4.99 tracked US shipping rate.</p>
      <p>As soon as your order ships, your tracking number is added to your order on the Track page—just enter your order ID and checkout email to follow delivery.</p>
      <p>If a package is marked delivered and you cannot locate it, reach out through our contact page within 7 days so we can investigate with the carrier.</p>
    </Article>
  );
}
