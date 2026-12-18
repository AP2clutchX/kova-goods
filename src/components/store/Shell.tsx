"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { money } from "@/lib/money";
import { UPSELL_SLUGS } from "@/lib/types";
import { useCart } from "./cart";

export function Shell({ stripeLive, children }: { stripeLive: boolean; children: React.ReactNode }) {
  const cart = useCart();
  const { open: cartOpen, setOpen } = cart;
  const [menu, setMenu] = useState(false);
  const { quote } = cart;
  const progress = Math.min(100, (quote.discountedCents / 5000) * 100);
  const upsells = cart.products.filter(
    (product) => UPSELL_SLUGS.includes(product.slug as (typeof UPSELL_SLUGS)[number]) && !cart.items.some((item) => item.slug === product.slug),
  );

  useEffect(() => {
    if (!cartOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, setOpen]);

  return (
    <>
      <div className="sticky top-0 z-40">
        <div className="bg-ink px-4 py-2 text-center text-[11px] leading-snug tracking-wide text-paper sm:text-xs">
          Free Express US Shipping on Orders $50+ • Holiday Flash Sale: Up to 40% Off
        </div>
        <header className="border-b border-line bg-paper/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" className="flex items-baseline gap-2" onClick={() => setMenu(false)}>
              <span className="font-display text-2xl tracking-tight">Kova</span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-stone-500">Goods</span>
            </Link>
            <nav className="hidden items-center gap-8 text-sm sm:flex">
              <Link href="/#shop" className="hover:text-clay">Shop</Link>
              <Link href="/track" className="hover:text-clay">Track</Link>
              <Link href="/contact" className="hover:text-clay">Contact</Link>
            </nav>
            <div className="flex items-center gap-2">
              <button type="button" className="px-2 py-2 text-sm sm:hidden" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu((open) => !open)}>
                Menu
              </button>
              <button type="button" className="relative rounded-full bg-ink px-4 py-2 text-sm text-paper" onClick={() => cart.setOpen(true)}>
                Cart
                <span className="ml-2 inline-flex min-w-5 justify-center rounded-full bg-white/15 px-1.5 text-xs">
                  {cart.ready ? cart.count : 0}
                </span>
              </button>
            </div>
          </div>
          {menu && (
            <nav className="flex flex-col gap-3 border-t border-line px-4 py-4 text-sm sm:hidden">
              <Link href="/#shop" onClick={() => setMenu(false)}>Shop</Link>
              <Link href="/track" onClick={() => setMenu(false)}>Track order</Link>
              <Link href="/contact" onClick={() => setMenu(false)}>Contact</Link>
            </nav>
          )}
        </header>
      </div>

      <main className="min-h-[70vh]">{children}</main>

      <footer className="mt-16 border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-3xl">Kova Goods</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-stone-600">
              A tight edit of the home, kitchen, and daily upgrades people are buying right now. {stripeLive ? "Checkout is live on Stripe." : "Demo checkout is on until Stripe is connected."}
            </p>
          </div>
          <div className="text-sm leading-8">
            <p className="font-medium">Shop</p>
            <Link className="block text-stone-600" href="/#shop">Bestsellers</Link>
            <Link className="block text-stone-600" href="/track">Track an order</Link>
            <Link className="block text-stone-600" href="/contact">Contact</Link>
          </div>
          <div className="text-sm leading-8">
            <p className="font-medium">Policies</p>
            <Link className="block text-stone-600" href="/shipping">Shipping</Link>
            <Link className="block text-stone-600" href="/returns">Returns</Link>
            <Link className="block text-stone-600" href="/privacy">Privacy</Link>
            <Link className="block text-stone-600" href="/terms">Terms</Link>
            <Link className="block text-stone-600" href="/admin">Admin</Link>
          </div>
        </div>
        <p className="border-t border-line px-4 py-4 text-center text-xs text-stone-500">© {new Date().getFullYear()} Kova Goods. Ships within the United States.</p>
      </footer>

      {cart.open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Close cart" onClick={() => cart.setOpen(false)} />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-paper shadow-2xl" role="dialog" aria-label="Your cart">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-2xl">Your cart</h2>
              <button type="button" className="text-sm" onClick={() => cart.setOpen(false)}>Close</button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              <div>
                <div className="mb-2 flex justify-between text-xs text-stone-600">
                  <span>
                    {quote.lines.length === 0
                      ? "Free express shipping starts at $50"
                      : quote.freeShipping
                        ? "Free express shipping unlocked"
                        : `${money(quote.amountToFreeShippingCents)} away from free shipping`}
                  </span>
                  <span>$50</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full bg-ink" style={{ width: `${quote.lines.length ? progress : 0}%` }} />
                </div>
              </div>

              {quote.lines.length === 0 ? (
                <p className="rounded-3xl border border-dashed border-line bg-white px-4 py-8 text-center text-sm text-stone-600">
                  Your cart is empty. The December edit is one tap away.
                </p>
              ) : (
                <ul className="space-y-4">
                  {quote.lines.map((line) => (
                    <li key={line.slug} className="flex gap-3">
                      <Link href={`/product/${line.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white" onClick={() => cart.setOpen(false)}>
                        <Image src={line.image} alt="" fill className="object-cover" sizes="80px" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{line.title}</p>
                        <p className="mt-1 text-sm">{money(line.lineCents)}</p>
                        {line.bundleSavingsCents > 0 && <p className="text-xs text-moss">Buy 2, save 15% applied</p>}
                        <div className="mt-2 flex items-center gap-2">
                          <button type="button" className="h-8 w-8 rounded-full border border-line bg-white" onClick={() => cart.setQty(line.slug, line.qty - 1)} aria-label="Decrease quantity">−</button>
                          <span className="w-6 text-center text-sm">{line.qty}</span>
                          <button type="button" className="h-8 w-8 rounded-full border border-line bg-white" onClick={() => cart.setQty(line.slug, line.qty + 1)} aria-label="Increase quantity">+</button>
                          <button type="button" className="ml-auto text-xs text-stone-500" onClick={() => cart.remove(line.slug)}>Remove</button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {upsells.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Add one more</p>
                  <div className="mt-3 space-y-3">
                    {upsells.map((product) => (
                      <div key={product.slug} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-2">
                        <div className="relative h-14 w-14 overflow-hidden rounded-xl">
                          <Image src={product.image} alt="" fill className="object-cover" sizes="56px" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{product.title}</p>
                          <p className="text-xs text-stone-500">{money(product.priceCents)}</p>
                        </div>
                        <button type="button" className="rounded-full bg-ink px-3 py-2 text-xs text-paper" onClick={() => cart.add(product.slug, 1, false)}>
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="border-t border-line bg-white px-5 py-4">
              <form
                className="flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  cart.applyPromo();
                }}
              >
                <input
                  value={cart.promoInput}
                  onChange={(event) => cart.setPromoInput(event.target.value)}
                  placeholder="Promo code"
                  aria-label="Promo code"
                  className="w-full rounded-full border border-line px-4 py-2.5 text-sm"
                />
                <button type="submit" className="rounded-full border border-ink px-4 text-sm">Apply</button>
              </form>
              {quote.promoMessage && <p className={`mt-2 text-xs ${quote.promoValid ? "text-moss" : "text-clay"}`}>{quote.promoMessage}</p>}
              <dl className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(quote.merchandiseCents)}</dd></div>
                {quote.bundleCents > 0 && <div className="flex justify-between text-moss"><dt>Bundle savings</dt><dd>−{money(quote.bundleCents)}</dd></div>}
                {quote.promoCents > 0 && <div className="flex justify-between text-moss"><dt>KOVA15</dt><dd>−{money(quote.promoCents)}</dd></div>}
                <div className="flex justify-between"><dt>Shipping</dt><dd>{quote.lines.length === 0 ? "—" : quote.shippingCents === 0 ? "Free" : money(quote.shippingCents)}</dd></div>
                <div className="flex justify-between pt-1 text-base font-medium"><dt>Total</dt><dd>{money(quote.totalCents)}</dd></div>
              </dl>
              <Link
                href="/checkout"
                aria-disabled={quote.lines.length === 0}
                className={`mt-4 block rounded-full py-3 text-center text-sm ${quote.lines.length === 0 ? "pointer-events-none bg-stone-300 text-white" : "bg-ink text-paper"}`}
                onClick={() => cart.setOpen(false)}
              >
                Checkout
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
