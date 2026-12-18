import Stripe from "stripe";
import { stripeLive } from "./auth";
import {
  attachCheckoutSession,
  completeCheckout,
  createOrder,
  getCheckout,
  getOrderBySession,
  getProduct,
  saveCheckout,
  type CheckoutDraft,
} from "./db";
import { publicOriginFromHeaders } from "./origin";
import { distributePromo, normalizeQty, priceCart } from "./pricing";
import type { Order, Product } from "./types";

export class CheckoutError extends Error {}

type ItemRequest = { slug?: unknown; qty?: unknown };

export async function quoteItems(items: ItemRequest[], promo: string) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new CheckoutError("Your cart is empty.");
  }
  const merged = new Map<string, number>();
  for (const item of items) {
    const slug = typeof item?.slug === "string" ? item.slug : "";
    if (!slug) continue;
    merged.set(slug, (merged.get(slug) || 0) + normalizeQty(item.qty));
  }
  if (merged.size === 0) throw new CheckoutError("Your cart is empty.");

  const entries: { product: Product; qty: number }[] = [];
  for (const [slug, qty] of merged) {
    const product = await getProduct(slug);
    if (!product || !product.active) {
      throw new CheckoutError("One of the items in your cart is no longer available.");
    }
    entries.push({ product, qty: Math.min(10, qty) });
  }
  return priceCart(entries, typeof promo === "string" ? promo : "");
}

function draftFromQuote(quote: Awaited<ReturnType<typeof quoteItems>>): CheckoutDraft {
  return {
    lines: quote.lines.map((line) => ({
      slug: line.slug,
      title: line.title,
      qty: line.qty,
      unitCents: line.unitCents,
      lineCents: line.lineCents,
      supplierCents: line.supplierCents,
      image: line.image,
      cjUrl: line.cjUrl,
      aliUrl: line.aliUrl,
    })),
    merchandiseCents: quote.merchandiseCents,
    bundleCents: quote.bundleCents,
    promoCode: quote.promoCode,
    promoCents: quote.promoCents,
    shippingCents: quote.shippingCents,
    totalCents: quote.totalCents,
    supplierCents: quote.supplierCents,
  };
}

export function siteOrigin(request: Request): string {
  return publicOriginFromHeaders(request.headers);
}

function stripeClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new CheckoutError("Stripe is not configured.");
  return new Stripe(key);
}

export async function startStripeCheckout(request: Request, items: ItemRequest[], promo: string) {
  if (!stripeLive()) throw new CheckoutError("Stripe is not configured.");
  const quote = await quoteItems(items, promo);
  const draft = draftFromQuote(quote);
  const checkoutId = `chk_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  await saveCheckout(checkoutId, draft);

  const charged = distributePromo(quote.lines, quote.promoCents);
  const origin = siteOrigin(request);
  const stripe = stripeClient();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    adaptive_pricing: { enabled: false },
    customer_creation: "always",
    billing_address_collection: "auto",
    shipping_address_collection: { allowed_countries: ["US"] },
    phone_number_collection: { enabled: true },
    line_items: quote.lines
      .map((line, index) => ({ line, amount: charged[index] ?? line.lineCents }))
      .filter((entry) => entry.amount > 0)
      .map(({ line, amount }) => ({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: amount,
          product_data: {
            name: line.qty > 1 ? `${line.title} × ${line.qty}` : line.title,
            images: line.image.startsWith("http") ? [line.image] : undefined,
          },
        },
      })),
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: quote.shippingCents, currency: "usd" },
          display_name: quote.shippingCents === 0 ? "Free express US shipping" : "Standard US shipping",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 7 },
            maximum: { unit: "business_day", value: 15 },
          },
        },
      },
    ],
    success_url: `${origin}/order-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout?canceled=1`,
    metadata: { checkout_id: checkoutId, promo: quote.promoCode },
  });

  if (!session.url) throw new CheckoutError("Stripe did not return a checkout URL.");
  await attachCheckoutSession(checkoutId, session.id);
  return { url: session.url };
}

function text(value: unknown, label: string, max = 160): string {
  if (typeof value !== "string" || !value.trim()) throw new CheckoutError(`${label} is required.`);
  return value.trim().slice(0, max);
}

function optional(value: unknown, max = 160): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function placeDemoOrder(body: Record<string, unknown>) {
  const quote = await quoteItems(
    Array.isArray(body.items) ? (body.items as ItemRequest[]) : [],
    typeof body.promo === "string" ? body.promo : "",
  );
  const email = text(body.email, "Email", 180).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new CheckoutError("Enter a valid email.");
  const draft = draftFromQuote(quote);
  const order = await createOrder({
    email,
    name: text(body.name, "Full name"),
    phone: optional(body.phone, 40),
    line1: text(body.line1, "Street address"),
    line2: optional(body.line2),
    city: text(body.city, "City"),
    state: text(body.state, "State", 40),
    postal: text(body.postal, "ZIP code", 20),
    country: "US",
    items: draft.lines,
    merchandiseCents: draft.merchandiseCents,
    bundleCents: draft.bundleCents,
    promoCode: draft.promoCode,
    promoCents: draft.promoCents,
    shippingCents: draft.shippingCents,
    totalCents: draft.totalCents,
    supplierCents: draft.supplierCents,
    paymentStatus: "demo",
    paymentMode: "demo",
    stripeSessionId: "",
    fulfillmentStatus: "new",
    trackingNumber: "",
  });
  return order;
}

function addressPart(value: string | null | undefined): string {
  return value?.trim() || "";
}

export async function fulfillStripeSession(sessionId: string): Promise<Order> {
  const existing = await getOrderBySession(sessionId);
  if (existing) return existing;
  const stripe = stripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    throw new CheckoutError("This payment is not complete yet.");
  }
  const checkoutId = session.metadata?.checkout_id || "";
  const saved = await getCheckout(checkoutId);
  if (!saved) throw new CheckoutError("We couldn't match this payment to a cart.");
  const shipping = session.collected_information?.shipping_details;
  const details = session.customer_details;
  const address = shipping?.address || details?.address;
  const email = (details?.email || session.customer_email || "").toLowerCase();
  if (!email) throw new CheckoutError("Stripe did not return an email for this payment.");
  const paidTotal = typeof session.amount_total === "number" ? session.amount_total : saved.draft.totalCents;
  const order = await createOrder({
    email,
    name: shipping?.name || details?.name || "Kova customer",
    phone: details?.phone || "",
    line1: addressPart(address?.line1),
    line2: addressPart(address?.line2),
    city: addressPart(address?.city),
    state: addressPart(address?.state),
    postal: addressPart(address?.postal_code),
    country: addressPart(address?.country) || "US",
    items: saved.draft.lines,
    merchandiseCents: saved.draft.merchandiseCents,
    bundleCents: saved.draft.bundleCents,
    promoCode: saved.draft.promoCode,
    promoCents: saved.draft.promoCents,
    shippingCents: saved.draft.shippingCents,
    totalCents: paidTotal,
    supplierCents: saved.draft.supplierCents,
    paymentStatus: "paid",
    paymentMode: "stripe",
    stripeSessionId: session.id,
    fulfillmentStatus: "new",
    trackingNumber: "",
  });
  await completeCheckout(checkoutId);
  return order;
}
