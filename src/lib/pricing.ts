import type { OrderItem, Product } from "./types";

export const FREE_SHIPPING_CENTS = 5000;
export const SHIPPING_CENTS = 499;
export const BUNDLE_QTY = 2;
export const BUNDLE_RATE = 0.15;
export const PROMO_CODE = "KOVA15";
export const PROMO_RATE = 0.15;
export const MAX_QTY = 10;

export type PricedLine = OrderItem & {
  bundleSavingsCents: number;
  compareAtCents: number;
};

export type CartQuote = {
  lines: PricedLine[];
  merchandiseCents: number;
  bundleCents: number;
  promoCode: string;
  promoValid: boolean;
  promoCents: number;
  discountedCents: number;
  shippingCents: number;
  totalCents: number;
  supplierCents: number;
  profitCents: number;
  amountToFreeShippingCents: number;
  freeShipping: boolean;
  promoMessage: string;
};

export function normalizeQty(value: unknown): number {
  const qty = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(MAX_QTY, Math.round(qty)));
}

export function priceCart(
  entries: { product: Product; qty: number }[],
  promoInput: string,
): CartQuote {
  const lines: PricedLine[] = entries.map(({ product, qty }) => {
    const safeQty = normalizeQty(qty);
    const raw = product.priceCents * safeQty;
    const bundle = safeQty >= BUNDLE_QTY;
    const lineCents = bundle ? Math.round(raw * (1 - BUNDLE_RATE)) : raw;
    return {
      slug: product.slug,
      title: product.title,
      qty: safeQty,
      unitCents: product.priceCents,
      lineCents,
      supplierCents: product.supplierCostCents,
      image: product.image,
      cjUrl: product.cjUrl,
      aliUrl: product.aliUrl,
      bundleSavingsCents: raw - lineCents,
      compareAtCents: product.compareAtCents,
    };
  });

  const merchandiseCents = lines.reduce((sum, line) => sum + line.unitCents * line.qty, 0);
  const bundleCents = lines.reduce((sum, line) => sum + line.bundleSavingsCents, 0);
  const afterBundle = merchandiseCents - bundleCents;
  const code = promoInput.trim().toUpperCase();
  const promoValid = code === PROMO_CODE;
  const promoCents = promoValid ? Math.round(afterBundle * PROMO_RATE) : 0;
  const discountedCents = Math.max(0, afterBundle - promoCents);
  const freeShipping = discountedCents >= FREE_SHIPPING_CENTS;
  const shippingCents = discountedCents === 0 || freeShipping ? 0 : SHIPPING_CENTS;
  const totalCents = discountedCents + shippingCents;
  const supplierCents = lines.reduce((sum, line) => sum + line.supplierCents * line.qty, 0);

  let promoMessage = "";
  if (code && promoValid) promoMessage = "KOVA15 applied — 15% off.";
  else if (code) promoMessage = "That code isn't active. Try KOVA15.";

  return {
    lines,
    merchandiseCents,
    bundleCents,
    promoCode: promoValid ? PROMO_CODE : "",
    promoValid,
    promoCents,
    discountedCents,
    shippingCents,
    totalCents,
    supplierCents,
    profitCents: totalCents - supplierCents,
    amountToFreeShippingCents: Math.max(0, FREE_SHIPPING_CENTS - discountedCents),
    freeShipping,
    promoMessage,
  };
}

export function distributePromo(lines: PricedLine[], promoCents: number): number[] {
  if (lines.length === 0) return [];
  const base = lines.map((line) => line.lineCents);
  const total = base.reduce((sum, amount) => sum + amount, 0);
  if (promoCents <= 0 || total <= 0) return base;
  const reduced = base.map((amount) => amount - Math.floor((promoCents * amount) / total));
  const drift = reduced.reduce((sum, amount) => sum + amount, 0) - (total - promoCents);
  reduced[reduced.length - 1] -= drift;
  return reduced.map((amount) => Math.max(0, amount));
}
