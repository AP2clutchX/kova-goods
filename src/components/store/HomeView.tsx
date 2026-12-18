"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FAQS, REVIEWS, TRUST } from "@/lib/content";
import { money, percentOff } from "@/lib/money";
import { CATEGORIES, type Product } from "@/lib/types";
import { useCart } from "./cart";
import { Stars, TrustIcon, fieldClass } from "./ui";

export function HomeView({ products }: { products: Product[] }) {
  const cart = useCart();
  const hero = products.find((product) => product.slug === "turbosteam-pro") ?? products[0];
  const [category, setCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);
  const [email, setEmail] = useState("");
  const [signup, setSignup] = useState("");
  const [sending, setSending] = useState(false);
  const present = Array.from(new Set(products.map((product) => product.category)));
  const order: string[] = [...CATEGORIES];
  const ordered = [
    ...order.filter((name) => present.includes(name)),
    ...present.filter((name) => !order.includes(name)),
  ];
  const categories = ["All", ...ordered];
  const visible = useMemo(
    () => products.filter((product) => category === "All" || product.category === category),
    [products, category],
  );

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setSignup("");
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json()) as { error?: string; already?: boolean };
    setSending(false);
    if (!response.ok) {
      setSignup(data.error || "Could not save that email.");
      return;
    }
    setEmail("");
    setSignup(data.already ? "You’re already on the list. Code KOVA15 is still 15% off." : "You’re in. Use code KOVA15 for 15% off.");
  }

  return (
    <div>
      {hero && (
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-clay">December 2026 · The viral edit</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] tracking-tight sm:text-6xl">
              Steam the mess. Skip the scrub.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-stone-600 sm:text-lg">
              {hero.title} is the pressurized handheld steamer cleaning up kitchens on the feed. Kova curates 50 daily upgrades across home, kitchen, beauty, tech, and more, priced like a brand and fulfilled as they sell.
            </p>
            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-3xl">{money(hero.priceCents)}</span>
              <span className="text-stone-400 line-through">{money(hero.compareAtCents)}</span>
              <span className="rounded-full bg-ink px-2.5 py-1 text-xs text-paper">Save {percentOff(hero.priceCents, hero.compareAtCents)}%</span>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={`/product/${hero.slug}`} className="rounded-full bg-ink px-6 py-3 text-center text-sm text-paper">
                Shop TurboSteam
              </Link>
              <a href="#shop" className="rounded-full border border-ink px-6 py-3 text-center text-sm">
                Browse the edit
              </a>
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-white sm:aspect-[16/11]">
            <Image src="/products/hero-turbosteam.jpg" alt="TurboSteam Pro steaming a stovetop in a bright kitchen" fill priority className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </section>
      )}

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {TRUST.map((item, index) => (
            <div key={item.title} className="flex gap-3">
              <span className="mt-0.5 text-ink"><TrustIcon index={index} /></span>
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="mt-1 text-sm leading-5 text-stone-600">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="shop" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-stone-500">Bestsellers</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">The December edit</h2>
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-end sm:px-0">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm ${category === item ? "bg-ink text-paper" : "border border-line bg-white"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {visible.map((product) => {
            const off = percentOff(product.priceCents, product.compareAtCents);
            return (
              <article key={product.slug} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white">
                <Link href={`/product/${product.slug}`} className="relative aspect-square bg-paper">
                  <Image src={product.image} alt={product.title} fill className="object-cover" sizes="(min-width: 1024px) 25vw, 50vw" />
                  {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[11px] text-paper">−{off}%</span>}
                </Link>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-stone-500">{product.category}</p>
                  <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 font-display text-lg leading-tight">
                    {product.title}
                  </Link>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
                    {product.reviewCount > 0 ? (
                      <>
                        <Stars value={product.rating} />
                        <span>{product.rating.toFixed(1)}</span>
                      </>
                    ) : (
                      <span>New</span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-base font-medium">{money(product.priceCents)}</span>
                    {off > 0 && <span className="text-xs text-stone-400 line-through">{money(product.compareAtCents)}</span>}
                  </div>
                  <button type="button" className="mt-4 rounded-full bg-ink py-2.5 text-sm text-paper" onClick={() => cart.add(product.slug)}>
                    Quick add
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {visible.length === 0 && <p className="mt-8 text-sm text-stone-600">Nothing in this aisle right now.</p>}
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/60">Why shop Kova</p>
            <h2 className="mt-3 font-display text-3xl">A short list, on purpose.</h2>
          </div>
          <p className="text-sm leading-7 text-white/75">
            These are the home and kitchen pieces showing up in December carts: a steamer, a rotary grater, an indoor grill, and the small tools that make a room feel finished. Prices are the retail you see. Supplier cost lives in the owner dashboard so profit is obvious before you fulfill.
          </p>
          <p className="text-sm leading-7 text-white/75">
            Buy two of anything and the bundle takes 15% off that line. KOVA15 takes another 15% off the cart. Orders of $50 or more after discounts ship free inside the US, with a tracking number when the supplier hands it off.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl sm:text-4xl">Notes from the feed</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {REVIEWS.map((review) => (
            <figure key={review.name} className="rounded-3xl border border-line bg-white p-6">
              <Stars value={review.stars} />
              <blockquote className="mt-4 text-lg leading-7">“{review.quote}”</blockquote>
              <figcaption className="mt-4 text-sm text-stone-500">{review.name} · {review.detail}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-4 sm:px-6">
        <h2 className="font-display text-3xl">Questions, answered</h2>
        <div className="mt-6 divide-y divide-line rounded-3xl border border-line bg-white">
          {FAQS.map((faq, index) => {
            const open = openFaq === index;
            return (
              <div key={faq.q}>
                <button type="button" className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" aria-expanded={open} onClick={() => setOpenFaq(open ? -1 : index)}>
                  <span className="font-medium">{faq.q}</span>
                  <span aria-hidden>{open ? "–" : "+"}</span>
                </button>
                {open && <p className="px-5 pb-5 text-sm leading-6 text-stone-600">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="rounded-[2rem] bg-white px-6 py-10 sm:px-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-clay">Get 15% off — use code KOVA15</p>
          <h2 className="mt-3 max-w-xl font-display text-3xl sm:text-4xl">The next drop, in your inbox. The code works today.</h2>
          <form className="mt-6 flex flex-col gap-3 sm:flex-row" onSubmit={subscribe}>
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" aria-label="Email address" className={`${fieldClass} sm:max-w-sm`} />
            <button type="submit" disabled={sending} className="rounded-full bg-ink px-6 py-3 text-sm text-paper disabled:opacity-60">
              {sending ? "Saving…" : "Get the code"}
            </button>
          </form>
          {signup && <p className="mt-3 text-sm">{signup}</p>}
        </div>
      </section>
    </div>
  );
}
