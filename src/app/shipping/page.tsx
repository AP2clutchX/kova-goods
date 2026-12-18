import type { Metadata } from "next";
import { Article } from "@/components/store/ui";

export const metadata: Metadata = { title: "Shipping policy" };

export default function ShippingPage() {
  return (
    <Article title="Shipping policy">
      <p>Kova Goods ships to addresses in the United States. We don’t ship to PO boxes that a carrier won’t accept, and we don’t ship internationally yet.</p>
      <p>Orders are placed with the supplier within one business day. A tracked shipment usually arrives in 7–15 business days. That window is the honest one for this kind of product, and it is what we tell you on the product page too.</p>
      <p>Orders of $50 or more, after bundle savings and promo codes, ship free. The announcement calls this free express US shipping: we buy the supplier’s tracked, faster method rather than the cheapest untracked one. It is not overnight courier service.</p>
      <p>Orders under $50 have a $4.99 shipping charge, also tracked.</p>
      <p>When the supplier hands off a tracking number, it shows on your order in the Track page. You’ll need the order ID from checkout and the email you used.</p>
      <p>If a package is marked delivered and you don’t have it, contact us within 7 days and we’ll open a trace with the supplier.</p>
    </Article>
  );
}
