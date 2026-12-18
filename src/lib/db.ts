import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { Pool, type QueryResultRow } from "pg";
import { SEED_PRODUCTS } from "./catalog";
import type {
  FulfillmentStatus,
  Message,
  Order,
  OrderItem,
  Product,
  Spec,
  Stats,
  Subscriber,
} from "./types";

type Row = Record<string, unknown>;

type Driver = {
  all(sql: string, params?: unknown[]): Promise<Row[]>;
  get(sql: string, params?: unknown[]): Promise<Row | undefined>;
  run(sql: string, params?: unknown[]): Promise<void>;
  exec(sql: string): Promise<void>;
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS products (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  compare_at_cents INTEGER NOT NULL,
  supplier_cost_cents INTEGER NOT NULL,
  blurb TEXT NOT NULL,
  description TEXT NOT NULL,
  benefits_json TEXT NOT NULL,
  specs_json TEXT NOT NULL,
  image TEXT NOT NULL,
  images_json TEXT NOT NULL,
  rating REAL NOT NULL,
  review_count INTEGER NOT NULL,
  cj_url TEXT NOT NULL,
  ali_url TEXT NOT NULL,
  active INTEGER NOT NULL,
  sort_order INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal TEXT NOT NULL,
  country TEXT NOT NULL,
  items_json TEXT NOT NULL,
  merchandise_cents INTEGER NOT NULL,
  bundle_cents INTEGER NOT NULL,
  promo_code TEXT NOT NULL,
  promo_cents INTEGER NOT NULL,
  shipping_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  supplier_cents INTEGER NOT NULL,
  payment_status TEXT NOT NULL,
  payment_mode TEXT NOT NULL,
  stripe_session_id TEXT NOT NULL,
  fulfillment_status TEXT NOT NULL,
  tracking_number TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS checkouts (
  id TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  stripe_session_id TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS subscribers (
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS orders_stripe_session_idx ON orders (stripe_session_id) WHERE stripe_session_id <> '';
`;

const globalStore = globalThis as unknown as {
  kovaDriver?: Driver;
  kovaReady?: Promise<void>;
};

function num(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function str(value: unknown): string {
  return value == null ? "" : String(value);
}

function parseJson<T>(raw: unknown, fallback: T): T {
  try {
    return JSON.parse(str(raw)) as T;
  } catch {
    return fallback;
  }
}

function toPg(sql: string): string {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

function sqliteDriver(): Driver {
  const dir = process.env.DATA_DIR?.trim() || path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "kova.sqlite"));
  db.exec("PRAGMA journal_mode = WAL;");
  return {
    async all(sql, params = []) {
      return db.prepare(sql).all(...params);
    },
    async get(sql, params = []) {
      return db.prepare(sql).get(...params);
    },
    async run(sql, params = []) {
      db.prepare(sql).run(...params);
    },
    async exec(sql) {
      db.exec(sql);
    },
  };
}

function postgresSsl(connectionString: string): false | { rejectUnauthorized: boolean } {
  if (connectionString.includes("sslmode=disable")) return false;
  if (connectionString.includes("localhost") || connectionString.includes("127.0.0.1")) return false;
  try {
    const host = new URL(connectionString).hostname;
    if (!host.includes(".")) return false;
    return { rejectUnauthorized: false };
  } catch {
    return { rejectUnauthorized: false };
  }
}

function postgresDriver(connectionString: string): Driver {
  const pool = new Pool({
    connectionString,
    ssl: postgresSsl(connectionString),
    max: 5,
  });
  const query = async (sql: string, params: unknown[] = []) => {
    const result = await pool.query<QueryResultRow>(toPg(sql), params);
    return result.rows as Row[];
  };
  return {
    all: query,
    async get(sql, params = []) {
      const rows = await query(sql, params);
      return rows[0];
    },
    async run(sql, params = []) {
      await query(sql, params);
    },
    async exec(sql) {
      const statements = sql
        .split(";")
        .map((part) => part.trim())
        .filter(Boolean);
      for (const statement of statements) {
        await pool.query(statement);
      }
    },
  };
}

function driver(): Driver {
  if (!globalStore.kovaDriver) {
    const url = process.env.DATABASE_URL?.trim() || "";
    globalStore.kovaDriver =
      url.startsWith("postgres://") || url.startsWith("postgresql://")
        ? postgresDriver(url)
        : sqliteDriver();
  }
  return globalStore.kovaDriver;
}

async function ready(): Promise<Driver> {
  const db = driver();
  if (!globalStore.kovaReady) {
    globalStore.kovaReady = (async () => {
      await db.exec(SCHEMA);
      // Insert any seed products that are missing (new catalog additions) without
      // touching existing products, admin edits, or orders.
      const existing = await db.all("SELECT slug FROM products");
      const have = new Set(existing.map((row) => str(row.slug)));
      const now = new Date().toISOString();
      for (const product of SEED_PRODUCTS) {
        if (!have.has(product.slug)) {
          await insertProductRow(db, product, now, true);
        }
      }
    })();
  }
  await globalStore.kovaReady;
  return db;
}

async function insertProductRow(db: Driver, product: Product, createdAt: string, ignoreExisting = false) {
  await db.run(
    `INSERT INTO products (
      slug, title, category, price_cents, compare_at_cents, supplier_cost_cents,
      blurb, description, benefits_json, specs_json, image, images_json,
      rating, review_count, cj_url, ali_url, active, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)${ignoreExisting ? " ON CONFLICT (slug) DO NOTHING" : ""}`,
    [
      product.slug,
      product.title,
      product.category,
      product.priceCents,
      product.compareAtCents,
      product.supplierCostCents,
      product.blurb,
      product.description,
      JSON.stringify(product.benefits),
      JSON.stringify(product.specs),
      product.image,
      JSON.stringify(product.images),
      product.rating,
      product.reviewCount,
      product.cjUrl,
      product.aliUrl,
      product.active ? 1 : 0,
      product.sortOrder,
      createdAt,
    ],
  );
}

function mapProduct(row: Row): Product {
  const image = str(row.image);
  const images = parseJson<string[]>(row.images_json, [image]);
  return {
    slug: str(row.slug),
    title: str(row.title),
    category: str(row.category),
    priceCents: num(row.price_cents),
    compareAtCents: num(row.compare_at_cents),
    supplierCostCents: num(row.supplier_cost_cents),
    blurb: str(row.blurb),
    description: str(row.description),
    benefits: parseJson<string[]>(row.benefits_json, []),
    specs: parseJson<Spec[]>(row.specs_json, []),
    image,
    images: images.length ? images : [image],
    rating: num(row.rating),
    reviewCount: num(row.review_count),
    cjUrl: str(row.cj_url),
    aliUrl: str(row.ali_url),
    active: num(row.active) === 1,
    sortOrder: num(row.sort_order),
  };
}

function mapOrder(row: Row): Order {
  return {
    id: str(row.id),
    email: str(row.email),
    name: str(row.name),
    phone: str(row.phone),
    line1: str(row.line1),
    line2: str(row.line2),
    city: str(row.city),
    state: str(row.state),
    postal: str(row.postal),
    country: str(row.country),
    items: parseJson<OrderItem[]>(row.items_json, []),
    merchandiseCents: num(row.merchandise_cents),
    bundleCents: num(row.bundle_cents),
    promoCode: str(row.promo_code),
    promoCents: num(row.promo_cents),
    shippingCents: num(row.shipping_cents),
    totalCents: num(row.total_cents),
    supplierCents: num(row.supplier_cents),
    paymentStatus: str(row.payment_status) === "paid" ? "paid" : "demo",
    paymentMode: str(row.payment_mode) === "stripe" ? "stripe" : "demo",
    stripeSessionId: str(row.stripe_session_id),
    fulfillmentStatus: (str(row.fulfillment_status) || "new") as FulfillmentStatus,
    trackingNumber: str(row.tracking_number),
    createdAt: str(row.created_at),
  };
}

export async function listProducts(activeOnly = false): Promise<Product[]> {
  const db = await ready();
  const rows = activeOnly
    ? await db.all("SELECT * FROM products WHERE active = 1 ORDER BY sort_order ASC, title ASC")
    : await db.all("SELECT * FROM products ORDER BY sort_order ASC, title ASC");
  return rows.map(mapProduct);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const db = await ready();
  const row = await db.get("SELECT * FROM products WHERE slug = ?", [slug]);
  return row ? mapProduct(row) : undefined;
}

export async function countProducts(): Promise<number> {
  const db = await ready();
  const row = await db.get("SELECT COUNT(*) AS count FROM products");
  return num(row?.count);
}

export function slugify(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return slug || "product";
}

export async function createProduct(input: Product): Promise<Product> {
  const db = await ready();
  let slug = slugify(input.slug || input.title);
  let n = 2;
  while (await db.get("SELECT slug FROM products WHERE slug = ?", [slug])) {
    slug = `${slugify(input.title)}-${n++}`;
  }
  const product: Product = { ...input, slug, images: input.images.length ? input.images : [input.image] };
  const count = await db.get("SELECT COALESCE(MAX(sort_order), 0) AS max FROM products");
  product.sortOrder = num(count?.max) + 1;
  await insertProductRow(db, product, new Date().toISOString());
  return product;
}

export async function updateProduct(
  slug: string,
  patch: Partial<Pick<Product, "title" | "category" | "priceCents" | "compareAtCents" | "supplierCostCents" | "active" | "image" | "blurb" | "description" | "benefits">>,
): Promise<Product | undefined> {
  const current = await getProduct(slug);
  if (!current) return undefined;
  const next: Product = {
    ...current,
    title: patch.title?.trim() || current.title,
    category: patch.category?.trim() || current.category,
    priceCents: patch.priceCents ?? current.priceCents,
    compareAtCents: patch.compareAtCents ?? current.compareAtCents,
    supplierCostCents: patch.supplierCostCents ?? current.supplierCostCents,
    active: patch.active ?? current.active,
    image: patch.image || current.image,
    blurb: patch.blurb?.trim() || current.blurb,
    description: patch.description?.trim() || current.description,
    benefits: patch.benefits ?? current.benefits,
    images: patch.image ? [patch.image, ...current.images.filter((item) => item !== patch.image)] : current.images,
  };
  const db = await ready();
  await db.run(
    `UPDATE products SET title = ?, category = ?, price_cents = ?, compare_at_cents = ?, supplier_cost_cents = ?,
      active = ?, image = ?, images_json = ?, blurb = ?, description = ?, benefits_json = ? WHERE slug = ?`,
    [
      next.title,
      next.category,
      next.priceCents,
      next.compareAtCents,
      next.supplierCostCents,
      next.active ? 1 : 0,
      next.image,
      JSON.stringify(next.images),
      next.blurb,
      next.description,
      JSON.stringify(next.benefits),
      slug,
    ],
  );
  return next;
}

export type NewOrder = Omit<Order, "id" | "createdAt">;

async function uniqueOrderId(db: Driver): Promise<string> {
  for (let i = 0; i < 8; i += 1) {
    const id = `KG-${Math.floor(100000 + Math.random() * 900000)}`;
    const existing = await db.get("SELECT id FROM orders WHERE id = ?", [id]);
    if (!existing) return id;
  }
  return `KG-${Date.now().toString().slice(-8)}`;
}

export async function createOrder(input: NewOrder): Promise<Order> {
  const db = await ready();
  const id = await uniqueOrderId(db);
  const createdAt = new Date().toISOString();
  await db.run(
    `INSERT INTO orders (
      id, email, name, phone, line1, line2, city, state, postal, country, items_json,
      merchandise_cents, bundle_cents, promo_code, promo_cents, shipping_cents, total_cents,
      supplier_cents, payment_status, payment_mode, stripe_session_id, fulfillment_status,
      tracking_number, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.email,
      input.name,
      input.phone,
      input.line1,
      input.line2,
      input.city,
      input.state,
      input.postal,
      input.country,
      JSON.stringify(input.items),
      input.merchandiseCents,
      input.bundleCents,
      input.promoCode,
      input.promoCents,
      input.shippingCents,
      input.totalCents,
      input.supplierCents,
      input.paymentStatus,
      input.paymentMode,
      input.stripeSessionId,
      input.fulfillmentStatus,
      input.trackingNumber,
      createdAt,
    ],
  );
  return { ...input, id, createdAt };
}

export async function listOrders(): Promise<Order[]> {
  const db = await ready();
  const rows = await db.all("SELECT * FROM orders ORDER BY created_at DESC");
  return rows.map(mapOrder);
}

export async function getOrder(id: string): Promise<Order | undefined> {
  const db = await ready();
  const row = await db.get("SELECT * FROM orders WHERE id = ?", [id.trim().toUpperCase()]);
  return row ? mapOrder(row) : undefined;
}

export async function getOrderBySession(sessionId: string): Promise<Order | undefined> {
  const db = await ready();
  const row = await db.get("SELECT * FROM orders WHERE stripe_session_id = ?", [sessionId]);
  return row ? mapOrder(row) : undefined;
}

export async function findOrder(id: string, email: string): Promise<Order | undefined> {
  const db = await ready();
  const row = await db.get(
    "SELECT * FROM orders WHERE id = ? AND lower(email) = ?",
    [id.trim().toUpperCase(), email.trim().toLowerCase()],
  );
  return row ? mapOrder(row) : undefined;
}

const STATUSES: FulfillmentStatus[] = ["new", "ordered", "shipped", "delivered"];

export async function updateOrder(
  id: string,
  patch: { fulfillmentStatus?: string; trackingNumber?: string },
): Promise<Order | undefined> {
  const current = await getOrder(id);
  if (!current) return undefined;
  const status = STATUSES.includes(patch.fulfillmentStatus as FulfillmentStatus)
    ? (patch.fulfillmentStatus as FulfillmentStatus)
    : current.fulfillmentStatus;
  const tracking = patch.trackingNumber !== undefined ? patch.trackingNumber.trim() : current.trackingNumber;
  const db = await ready();
  await db.run(
    "UPDATE orders SET fulfillment_status = ?, tracking_number = ? WHERE id = ?",
    [status, tracking, current.id],
  );
  return { ...current, fulfillmentStatus: status, trackingNumber: tracking };
}

export type CheckoutDraft = {
  lines: OrderItem[];
  merchandiseCents: number;
  bundleCents: number;
  promoCode: string;
  promoCents: number;
  shippingCents: number;
  totalCents: number;
  supplierCents: number;
};

export async function saveCheckout(id: string, draft: CheckoutDraft): Promise<void> {
  const db = await ready();
  await db.run(
    "INSERT INTO checkouts (id, payload_json, stripe_session_id, status, created_at) VALUES (?, ?, ?, ?, ?)",
    [id, JSON.stringify(draft), "", "pending", new Date().toISOString()],
  );
}

export async function attachCheckoutSession(id: string, sessionId: string): Promise<void> {
  const db = await ready();
  await db.run("UPDATE checkouts SET stripe_session_id = ? WHERE id = ?", [sessionId, id]);
}

export async function getCheckout(id: string): Promise<{ id: string; draft: CheckoutDraft; status: string } | undefined> {
  const db = await ready();
  const row = await db.get("SELECT * FROM checkouts WHERE id = ?", [id]);
  if (!row) return undefined;
  return { id: str(row.id), draft: parseJson<CheckoutDraft>(row.payload_json, {} as CheckoutDraft), status: str(row.status) };
}

export async function completeCheckout(id: string): Promise<void> {
  const db = await ready();
  await db.run("UPDATE checkouts SET status = ? WHERE id = ?", ["complete", id]);
}

export async function addMessage(input: { name: string; email: string; subject: string; body: string }): Promise<Message> {
  const db = await ready();
  const message: Message = {
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    name: input.name,
    email: input.email,
    subject: input.subject,
    body: input.body,
    createdAt: new Date().toISOString(),
  };
  await db.run(
    "INSERT INTO messages (id, name, email, subject, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [message.id, message.name, message.email, message.subject, message.body, message.createdAt],
  );
  return message;
}

export async function listMessages(): Promise<Message[]> {
  const db = await ready();
  const rows = await db.all("SELECT * FROM messages ORDER BY created_at DESC");
  return rows.map((row) => ({
    id: str(row.id),
    name: str(row.name),
    email: str(row.email),
    subject: str(row.subject),
    body: str(row.body),
    createdAt: str(row.created_at),
  }));
}

export async function addSubscriber(email: string): Promise<{ created: boolean }> {
  const db = await ready();
  const normalized = email.trim().toLowerCase();
  const existing = await db.get("SELECT email FROM subscribers WHERE email = ?", [normalized]);
  if (existing) return { created: false };
  await db.run("INSERT INTO subscribers (email, created_at) VALUES (?, ?)", [normalized, new Date().toISOString()]);
  return { created: true };
}

export async function listSubscribers(): Promise<Subscriber[]> {
  const db = await ready();
  const rows = await db.all("SELECT * FROM subscribers ORDER BY created_at DESC");
  return rows.map((row) => ({ email: str(row.email), createdAt: str(row.created_at) }));
}

export async function stats(): Promise<Stats> {
  const db = await ready();
  const orders = await db.get(
    `SELECT COUNT(*) AS count,
      COALESCE(SUM(total_cents), 0) AS revenue,
      COALESCE(SUM(total_cents - supplier_cents), 0) AS profit,
      COALESCE(SUM(CASE WHEN payment_mode = 'demo' THEN 1 ELSE 0 END), 0) AS demo_count,
      COALESCE(SUM(CASE WHEN payment_mode = 'stripe' THEN 1 ELSE 0 END), 0) AS paid_count
    FROM orders`,
  );
  const subs = await db.get("SELECT COUNT(*) AS count FROM subscribers");
  const orderCount = num(orders?.count);
  const revenueCents = num(orders?.revenue);
  return {
    revenueCents,
    orderCount,
    profitCents: num(orders?.profit),
    averageOrderCents: orderCount ? Math.round(revenueCents / orderCount) : 0,
    subscriberCount: num(subs?.count),
    demoOrderCount: num(orders?.demo_count),
    paidOrderCount: num(orders?.paid_count),
  };
}
