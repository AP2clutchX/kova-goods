import type { Metadata } from "next";
import { Article } from "@/components/store/ui";

export const metadata: Metadata = { title: "Returns and refunds" };

export default function ReturnsPage() {
  return (
    <Article title="30-day returns & refunds">
      <p>You have 30 days from the delivery date to tell us an item arrived damaged, incomplete, or simply isn’t what you wanted. Email us through the contact form with your order ID, the email on the order, and a photo if something is broken.</p>
      <p>We’ll refund the product price to the original payment method, or replace the item, whichever you prefer. Demo orders placed before Stripe is connected were never charged, so there is nothing to refund — we’ll still help you practice the flow.</p>
      <p>If you send an item back, use a trackable service and keep the receipt. We refund after the return is scanned as delivered, unless we told you to keep a damaged item. Return shipping is on us when we shipped the wrong thing or it arrived broken. Otherwise return shipping is yours.</p>
      <p>Opened consumables that can’t be resold, and items sent back without an order ID, take longer because we have to match them by hand. Start with the contact form so the order is already in the queue.</p>
    </Article>
  );
}
