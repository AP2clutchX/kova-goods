import type { Metadata } from "next";
import { Article } from "@/components/store/ui";

export const metadata: Metadata = { title: "Returns and refunds" };

export default function ReturnsPage() {
  return (
    <Article title="30-day returns & exchanges">
      <p>Kova Goods accepts returns and exchanges for both defective and non-defective products within 30 days of delivery. Returned or exchanged items must be in new, unused condition in their original packaging.</p>
      <p>To start a return or exchange, message us through our contact page with your order ID and the email address used at checkout (plus a photo if an item arrived damaged or defective). We will reply with mail-in return instructions.</p>
      <p>All returns are accepted by mail using a trackable shipping service. There is no restocking fee ($0). For non-defective returns, return shipping is the customer’s responsibility. If an item arrives damaged, defective, or incorrect, we cover return shipping or send a free replacement.</p>
      <p>Approved refunds are issued in USD to your original payment method within 5 business days after we receive and inspect the return.</p>
    </Article>
  );
}
