import type { Metadata } from "next";
import { Article } from "@/components/store/ui";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <Article title="Terms of service">
      <p>By placing an order you agree to buy the items in your cart at the price shown at checkout, including any promo or bundle savings, plus shipping if your order is under $50 after discounts. Prices and availability can change, and we may cancel an order we can’t fulfill. If we cancel a paid order, we refund it.</p>
      <p>Product photos and descriptions are meant to be accurate. Small differences in color or accessory layout can happen with this kind of supply chain. If what arrives is materially different, the returns policy applies.</p>
      <p>Wellness items, including the neck massager, are comfort products. They are not medical devices and they are not a treatment.</p>
      <p>The site, the name Kova Goods, and the copy on these pages belong to the store. You can share product links. You don’t get a license to copy the store.</p>
      <p>These terms are governed by the laws of the United States and the state where the store owner operates. If a term is unenforceable, the rest still stand. Questions go through the contact form.</p>
    </Article>
  );
}
