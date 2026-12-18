import type { Metadata } from "next";
import { Article } from "@/components/store/ui";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <Article title="Privacy policy">
      <p>Kova Goods collects the details needed to take an order and answer you: name, email, phone, shipping address, and the items you bought. If you join the list, we store your email so we can send the occasional note and so the owner can export the list.</p>
      <p>Card numbers are handled by Stripe when live payments are on. They are not written into our database. In Demo Mode, checkout stores a test order and does not ask for a card.</p>
      <p>We use that information to fulfill orders, show you tracking, reply to messages, and understand which products sell. We don’t sell your personal information. Supplier partners receive the shipping details required to deliver what you ordered.</p>
      <p>The cart lives in your browser until you check out. Admin access is protected by a PIN and an expiring cookie.</p>
      <p>To ask what we have on you, or to be removed from the email list, use the contact form. We’ll delete the subscriber row and keep the order record only as long as we need it for fulfillment, refunds, and ordinary bookkeeping.</p>
    </Article>
  );
}
