"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { money } from "@/lib/money";
import { normalizeQty, priceCart } from "@/lib/pricing";
import { useCart } from "./cart";
import { Field, fieldClass } from "./ui";

export function CheckoutView({
  stripeLive,
  canceled,
  now,
  qty,
}: {
  stripeLive: boolean;
  canceled: boolean;
  now?: string;
  qty?: string;
}) {
  const cart = useCart();
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({
    email: "",
    name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postal: "",
  });

  const direct = useMemo(() => {
    if (!now) return null;
    const product = cart.products.find((item) => item.slug === now && item.active);
    if (!product) return null;
    return priceCart([{ product, qty: normalizeQty(qty) }], cart.quote.promoCode);
  }, [now, qty, cart.products, cart.quote.promoCode]);

  const quote = direct ?? cart.quote;

  function set(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function startStripe() {
    setPending(true);
    setError("");
    const response = await fetch("/api/checkout/stripe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        promo: cart.quote.promoCode,
        items: quote.lines.map((line) => ({ slug: line.slug, qty: line.qty })),
      }),
    });
    const data = (await response.json()) as { url?: string; error?: string };
    setPending(false);
    if (!response.ok || !data.url) {
      setError(data.error || "Stripe checkout didn’t start.");
      return;
    }
    window.location.href = data.url;
  }

  async function placeDemo(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/checkout/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        promo: cart.quote.promoCode,
        items: quote.lines.map((line) => ({ slug: line.slug, qty: line.qty })),
      }),
    });
    const data = (await response.json()) as { orderId?: string; error?: string };
    setPending(false);
    if (!response.ok || !data.orderId) {
      setError(data.error || "Could not save the test order.");
      return;
    }
    router.push(`/order-success?order=${data.orderId}`);
  }

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <div className="min-w-0">
        <h1 className="font-display text-4xl">Checkout</h1>
        {!stripeLive && (
          <p className="mt-4 break-words rounded-3xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6">
            Demo checkout is on. No card is charged. This saves a test order in the owner admin so you can practice fulfillment. Add <span className="font-medium">STRIPE_SECRET_KEY</span> to turn on live Stripe payments.
          </p>
        )}
        {canceled && <p className="mt-4 rounded-3xl bg-white px-4 py-3 text-sm">Stripe checkout was canceled. Your cart is still here.</p>}
        {quote.lines.length === 0 ? (
          <p className="mt-8 text-sm text-stone-600">
            Your cart is empty. <Link href="/#shop" className="underline">Shop the edit</Link>.
          </p>
        ) : stripeLive ? (
          <div className="mt-8">
            <p className="text-sm leading-6 text-stone-600">
              You’ll enter email, shipping address, and payment on Stripe’s secure page. We save the order after Stripe confirms it.
            </p>
            {error && <p className="mt-4 text-sm text-clay">{error}</p>}
            <button type="button" disabled={pending} onClick={startStripe} className="mt-6 rounded-full bg-ink px-6 py-3 text-sm text-paper disabled:opacity-60">
              {pending ? "Redirecting…" : "Pay securely with Stripe"}
            </button>
          </div>
        ) : (
          <form className="mt-8 grid min-w-0 gap-4 sm:grid-cols-2 [&>*]:min-w-0" onSubmit={placeDemo}>
            <Field label="Email"><input required type="email" className={fieldClass} value={form.email} onChange={(event) => set("email", event.target.value)} /></Field>
            <Field label="Full name"><input required className={fieldClass} value={form.name} onChange={(event) => set("name", event.target.value)} /></Field>
            <Field label="Phone"><input className={fieldClass} value={form.phone} onChange={(event) => set("phone", event.target.value)} /></Field>
            <Field label="State"><input required className={fieldClass} value={form.state} onChange={(event) => set("state", event.target.value)} /></Field>
            <div className="sm:col-span-2"><Field label="Street address"><input required className={fieldClass} value={form.line1} onChange={(event) => set("line1", event.target.value)} /></Field></div>
            <div className="sm:col-span-2"><Field label="Apartment, suite (optional)"><input className={fieldClass} value={form.line2} onChange={(event) => set("line2", event.target.value)} /></Field></div>
            <Field label="City"><input required className={fieldClass} value={form.city} onChange={(event) => set("city", event.target.value)} /></Field>
            <Field label="ZIP code"><input required className={fieldClass} value={form.postal} onChange={(event) => set("postal", event.target.value)} /></Field>
            {error && <p className="text-sm text-clay sm:col-span-2">{error}</p>}
            <div className="sm:col-span-2">
              <button type="submit" disabled={pending} className="rounded-full bg-ink px-6 py-3 text-sm text-paper disabled:opacity-60">
                {pending ? "Saving…" : "Place demo order"}
              </button>
            </div>
          </form>
        )}
      </div>
      <aside className="h-fit min-w-0 rounded-[2rem] border border-line bg-white p-5">
        <h2 className="font-display text-2xl">Order</h2>
        <ul className="mt-4 space-y-3">
          {quote.lines.map((line) => (
            <li key={line.slug} className="flex min-w-0 gap-3 text-sm">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-paper">
                <Image src={line.image} alt="" fill className="object-cover" sizes="56px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium">{line.title}</p>
                <p className="text-stone-500">Qty {line.qty}</p>
              </div>
              <p className="shrink-0">{money(line.lineCents)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(quote.merchandiseCents)}</dd></div>
          {quote.bundleCents > 0 && <div className="flex justify-between text-moss"><dt>Bundle</dt><dd>−{money(quote.bundleCents)}</dd></div>}
          {quote.promoCents > 0 && <div className="flex justify-between text-moss"><dt>{quote.promoCode}</dt><dd>−{money(quote.promoCents)}</dd></div>}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{quote.shippingCents === 0 ? "Free" : money(quote.shippingCents)}</dd></div>
          <div className="flex justify-between pt-1 text-base font-medium"><dt>Total</dt><dd>{money(quote.totalCents)}</dd></div>
        </dl>
        {!direct && <p className="mt-3 text-xs text-stone-500">Promo codes are applied in the cart. KOVA15 is 15% off.</p>}
        {direct && <p className="mt-3 text-xs text-stone-500">Buy now checks out this item only. Your saved cart stays put. {cart.quote.promoCode ? `${cart.quote.promoCode} is included.` : ""}</p>}
      </aside>
    </div>
  );
}
