export type Spec = { label: string; value: string };

export type Product = {
  slug: string;
  title: string;
  category: string;
  priceCents: number;
  compareAtCents: number;
  supplierCostCents: number;
  blurb: string;
  description: string;
  benefits: string[];
  specs: Spec[];
  image: string;
  images: string[];
  rating: number;
  reviewCount: number;
  cjUrl: string;
  aliUrl: string;
  active: boolean;
  sortOrder: number;
};

export type OrderItem = {
  slug: string;
  title: string;
  qty: number;
  unitCents: number;
  lineCents: number;
  supplierCents: number;
  image: string;
  cjUrl: string;
  aliUrl: string;
};

export type FulfillmentStatus = "new" | "ordered" | "shipped" | "delivered";

export type Order = {
  id: string;
  email: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal: string;
  country: string;
  items: OrderItem[];
  merchandiseCents: number;
  bundleCents: number;
  promoCode: string;
  promoCents: number;
  shippingCents: number;
  totalCents: number;
  supplierCents: number;
  paymentStatus: "paid" | "demo";
  paymentMode: "stripe" | "demo";
  stripeSessionId: string;
  fulfillmentStatus: FulfillmentStatus;
  trackingNumber: string;
  createdAt: string;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  createdAt: string;
};

export type Subscriber = {
  email: string;
  createdAt: string;
};

export type Stats = {
  revenueCents: number;
  orderCount: number;
  profitCents: number;
  averageOrderCents: number;
  subscriberCount: number;
  demoOrderCount: number;
  paidOrderCount: number;
};

export const CATEGORIES = [
  "Home & Cleaning",
  "Kitchen",
  "Wellness",
  "Smart Home",
] as const;

export const BUNDLED_IMAGES = [
  { src: "/products/turbosteam-pro.jpg", label: "Steam cleaner" },
  { src: "/products/spinchef-grater.jpg", label: "Cheese grater" },
  { src: "/products/smokefree-grill.jpg", label: "Indoor grill" },
  { src: "/products/gapglide-brushes.jpg", label: "Brush set" },
  { src: "/products/pulserelief-massager.jpg", label: "Neck massager" },
  { src: "/products/aerovac-pro.jpg", label: "Mini vacuum" },
  { src: "/products/glowmotion-leds.jpg", label: "LED lights" },
  { src: "/products/pourmaster-sprayer.jpg", label: "Oil sprayer" },
  { src: "/products/hero-turbosteam.jpg", label: "Kitchen lifestyle" },
] as const;

export const UPSELL_SLUGS = ["gapglide-brush-set", "pourmaster-sprayer"] as const;
