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
  "Skincare & Beauty",
  "Wellness",
  "Smart Home",
  "Tech & Gadgets",
  "Pet Gear",
  "Car & Travel",
  "Games & Desk",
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
  { src: "/products/ice-facial-roller.jpg", label: "Ice Facial Roller for Face & Eyes" },
  { src: "/products/stainless-gua-sha-set.jpg", label: "Stainless Steel Gua Sha Facial Tool" },
  { src: "/products/led-makeup-mirror.jpg", label: "LED Lighted Vanity Makeup Mirror" },
  { src: "/products/heated-eyelash-curler.jpg", label: "Rechargeable Heated Eyelash Curler" },
  { src: "/products/mini-skincare-fridge.jpg", label: "Mini Skincare Fridge with LED Mirror" },
  { src: "/products/scalp-massager-brush.jpg", label: "Silicone Scalp Massager Shampoo Brush" },
  { src: "/products/jade-facial-roller.jpg", label: "Facial Roller & Gua Sha Stone Set" },
  { src: "/products/silicone-facial-brush.jpg", label: "Silicone Facial Cleansing Brush (2-Pack)" },
  { src: "/products/satin-pillowcase-set.jpg", label: "Satin Pillowcase Set (2-Pack)" },
  { src: "/products/travel-cosmetic-bag.jpg", label: "Travel Cosmetic & Toiletry Bag" },
  { src: "/products/vegetable-chopper.jpg", label: "Vegetable Chopper with Container" },
  { src: "/products/electric-spin-scrubber.jpg", label: "Cordless Electric Spin Scrubber" },
  { src: "/products/milk-frother.jpg", label: "Handheld Milk Frother" },
  { src: "/products/portable-blender.jpg", label: "USB Rechargeable Portable Blender" },
  { src: "/products/magnetic-power-bank.jpg", label: "Magnetic Wireless Power Bank" },
  { src: "/products/phone-tripod.jpg", label: "62\" Phone Tripod with Remote" },
  { src: "/products/ring-light.jpg", label: "12\" LED Ring Light with Tripod & Phone H" },
  { src: "/products/mini-bluetooth-speaker.jpg", label: "Mini Bluetooth Speaker" },
  { src: "/products/wireless-charging-stand.jpg", label: "3-in-1 Wireless Charging Station" },
  { src: "/products/massage-gun.jpg", label: "Compact Massage Gun" },
  { src: "/products/smart-jump-rope.jpg", label: "Smart Jump Rope with Digital Counter" },
  { src: "/products/adjustable-dumbbells.jpg", label: "Adjustable Dumbbell Set" },
  { src: "/products/pet-hair-remover.jpg", label: "Reusable Pet Hair Remover" },
  { src: "/products/cat-toy-ball.jpg", label: "Interactive Motion Cat Toy Ball" },
  { src: "/products/pet-water-fountain.jpg", label: "Cat Water Fountain" },
  { src: "/products/car-gap-filler.jpg", label: "Car Seat Gap Filler (2-Pack)" },
  { src: "/products/car-trash-can.jpg", label: "Car Trash Can with Lid" },
  { src: "/products/car-phone-holder.jpg", label: "Car Phone Holder for Dashboard & Windshi" },
  { src: "/products/magnetic-building-tiles.jpg", label: "Magnetic Building Tiles Set" },
  { src: "/products/wooden-puzzle-cube.jpg", label: "Wooden Brain Teaser Puzzle Cube" },
  { src: "/products/rgb-desk-lamp.jpg", label: "RGB LED Desk Lamp" },
  { src: "/products/silicone-utensil-set.jpg", label: "Silicone Kitchen Utensil Set" },
  { src: "/products/glass-storage-containers.jpg", label: "Glass Food Storage Containers with Lids" },
  { src: "/products/bamboo-cutting-board.jpg", label: "Bamboo Cutting Board Set" },
  { src: "/products/microfiber-cleaning-cloths.jpg", label: "Microfiber Cleaning Cloths (Multi-Pack)" },
  { src: "/products/cable-organizer-clips.jpg", label: "Adhesive Cable Organizer Clips (Multi-Pa" },
  { src: "/products/laptop-stand.jpg", label: "Adjustable Aluminum Laptop Stand" },
  { src: "/products/yoga-mat.jpg", label: "Non-Slip Yoga & Exercise Mat" },
  { src: "/products/insulated-water-bottle.jpg", label: "Insulated Stainless Steel Water Bottle" },
  { src: "/products/pet-grooming-brush.jpg", label: "Self-Cleaning Pet Grooming Brush" },
  { src: "/products/sun-shade.jpg", label: "Foldable Windshield Sun Shade" },
  { src: "/products/desk-organizer.jpg", label: "Mesh Desk Organizer with Drawer" },
] as const;

export const UPSELL_SLUGS = ["gapglide-brush-set", "pourmaster-sprayer"] as const;
