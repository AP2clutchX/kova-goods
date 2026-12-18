"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { priceCart, type CartQuote } from "@/lib/pricing";
import type { Product } from "@/lib/types";

type CartItem = { slug: string; qty: number };

type CartValue = {
  items: CartItem[];
  ready: boolean;
  products: Product[];
  quote: CartQuote;
  promoInput: string;
  setPromoInput: (value: string) => void;
  applyPromo: (code?: string) => void;
  add: (slug: string, qty?: number, openDrawer?: boolean) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  removePurchased: (slugs: string[]) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  count: number;
};

const CartContext = createContext<CartValue | null>(null);

const EMPTY: CartQuote = priceCart([], "");

export function CartProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [applied, setApplied] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("kova-cart");
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: CartItem[]; promo?: string };
        if (Array.isArray(parsed.items)) {
          setItems(
            parsed.items
              .filter((item) => item && typeof item.slug === "string")
              .map((item) => ({ slug: item.slug, qty: Number(item.qty) || 1 })),
          );
        }
        if (typeof parsed.promo === "string") {
          setApplied(parsed.promo);
          setPromoInput(parsed.promo);
        }
      }
    } catch {
      /* ignore broken local carts */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("kova-cart", JSON.stringify({ items, promo: applied }));
  }, [items, applied, ready]);

  const quote = useMemo(() => {
    const entries = items.flatMap((item) => {
      const product = products.find((candidate) => candidate.slug === item.slug && candidate.active);
      return product ? [{ product, qty: item.qty }] : [];
    });
    const priced = priceCart(entries, applied);
    if (entries.length === 0 && !applied) return EMPTY;
    return priced;
  }, [items, products, applied]);

  const applyPromo = useCallback((code?: string) => {
    setPromoInput((current) => {
      const next = (code ?? current).trim();
      setApplied(next);
      return next;
    });
  }, []);

  const add = useCallback((slug: string, qty = 1, openDrawer = true) => {
    setItems((current) => {
      const found = current.find((item) => item.slug === slug);
      if (!found) return [...current, { slug, qty }];
      return current.map((item) => (item.slug === slug ? { ...item, qty: Math.min(10, item.qty + qty) } : item));
    });
    if (openDrawer) setOpen(true);
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setItems((current) =>
      qty <= 0 ? current.filter((item) => item.slug !== slug) : current.map((item) => (item.slug === slug ? { ...item, qty: Math.min(10, qty) } : item)),
    );
  }, []);

  const remove = useCallback((slug: string) => {
    setItems((current) => current.filter((item) => item.slug !== slug));
  }, []);

  const removePurchased = useCallback((slugs: string[]) => {
    setItems((current) => {
      const next = current.filter((item) => !slugs.includes(item.slug));
      return next.length === current.length ? current : next;
    });
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartValue>(
    () => ({
      items,
      ready,
      products,
      quote,
      promoInput,
      setPromoInput,
      applyPromo,
      add,
      setQty,
      remove,
      removePurchased,
      clear,
      open,
      setOpen,
      count: items.reduce((sum, item) => sum + item.qty, 0),
    }),
    [items, ready, products, quote, promoInput, applyPromo, add, setQty, remove, removePurchased, clear, open],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Cart is only available inside the store.");
  return value;
}
