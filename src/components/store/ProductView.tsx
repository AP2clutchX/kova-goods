"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { money, percentOff } from "@/lib/money";
import { priceCart } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { useCart } from "./cart";
import { Stars } from "./ui";

export function ProductView({ product, related }: { product: Product; related: Product[] }) {
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const quote = priceCart([{ product, qty }], "");
  const line = quote.lines[0];
  const off = percentOff(product.priceCents, product.compareAtCents);
  const image = product.images[active] || product.image;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-sm text-stone-500">
        <Link href="/#shop" className="hover:text-ink">Shop</Link>
        <span> / {product.category}</span>
      </p>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-white">
            <Image src={image} alt={product.title} fill priority className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, index) => (
                <button key={src} type="button" className={`relative h-16 w-16 overflow-hidden rounded-2xl border ${index === active ? "border-ink" : "border-line"}`} onClick={() => setActive(index)} aria-label={`Show image ${index + 1}`}>
                  <Image src={src} alt="" fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{product.category}</p>
          <h1 className="mt-2 font-display text-4xl leading-tight">{product.title}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm text-stone-500">
            {product.reviewCount > 0 ? (
              <>
                <Stars value={product.rating} />
                <span>{product.rating.toFixed(1)} · {product.reviewCount.toLocaleString()} ratings</span>
              </>
            ) : (
              <span>New arrival</span>
            )}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="font-display text-4xl">{money(line.lineCents)}</span>
            {qty === 1 && off > 0 && <span className="text-stone-400 line-through">{money(product.compareAtCents)}</span>}
            {off > 0 && <span className="rounded-full bg-clay px-2.5 py-1 text-xs text-white">Save {off}%</span>}
            {line.bundleSavingsCents > 0 && <span className="rounded-full bg-moss px-2.5 py-1 text-xs text-white">Bundle −{money(line.bundleSavingsCents)}</span>}
          </div>
          <p className="mt-4 max-w-lg text-sm leading-6 text-stone-600">{product.blurb}</p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setQty(1)} className={`rounded-2xl border px-3 py-3 text-left text-sm ${qty === 1 ? "border-ink bg-white" : "border-line bg-white/60"}`}>
              <span className="block font-medium">Single</span>
              <span className="text-stone-500">{money(product.priceCents)}</span>
            </button>
            <button type="button" onClick={() => setQty(Math.max(2, qty === 1 ? 2 : qty))} className={`rounded-2xl border px-3 py-3 text-left text-sm ${qty >= 2 ? "border-ink bg-white" : "border-line bg-white/60"}`}>
              <span className="block font-medium">Buy 2, save 15%</span>
              <span className="text-stone-500">{money(Math.round(product.priceCents * 2 * 0.85))}</span>
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-sm">Qty</span>
            <button type="button" className="h-10 w-10 rounded-full border border-line bg-white" onClick={() => setQty((current) => Math.max(1, current - 1))} aria-label="Decrease quantity">−</button>
            <span className="w-6 text-center">{qty}</span>
            <button type="button" className="h-10 w-10 rounded-full border border-line bg-white" onClick={() => setQty((current) => Math.min(10, current + 1))} aria-label="Increase quantity">+</button>
          </div>
          <p className="mt-2 text-xs text-stone-500">Code KOVA15 takes another 15% off in the cart.</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="rounded-full bg-ink px-6 py-3 text-sm text-paper" onClick={() => cart.add(product.slug, qty)}>
              Add to cart
            </button>
            <Link href={`/checkout?now=${product.slug}&qty=${qty}`} className="rounded-full border border-ink px-6 py-3 text-center text-sm">
              Buy now
            </Link>
          </div>

          <ul className="mt-8 space-y-2 text-sm leading-6">
            {product.benefits.map((benefit) => (
              <li key={benefit} className="flex gap-2">
                <span className="text-moss" aria-hidden>✓</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-3xl border border-line bg-white p-5">
            <h2 className="font-medium">Shipping & the 30-day guarantee</h2>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-stone-600">
              <li>1. We confirm the order today and place it with the supplier within one business day.</li>
              <li>2. Tracked handoff follows. Most US deliveries land in 7–15 business days.</li>
              <li>3. Orders of $50+ after discounts get free express US shipping.</li>
              <li>4. Not right? Tell us within 30 days of delivery for a refund of the product price.</li>
            </ol>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            {product.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-stone-500">{spec.label}</dt>
                <dd className="mt-1">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl">Pairs well</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related.map((item) => (
              <Link key={item.slug} href={`/product/${item.slug}`} className="overflow-hidden rounded-3xl border border-line bg-white">
                <div className="relative aspect-square">
                  <Image src={item.image} alt={item.title} fill className="object-cover" sizes="25vw" />
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-sm">{money(item.priceCents)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="mt-10 max-w-2xl text-sm leading-7 text-stone-600">{product.description}</p>
    </div>
  );
}
