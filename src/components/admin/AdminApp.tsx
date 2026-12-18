"use client";

import { useEffect, useRef, useState } from "react";
import { money, formatWhen } from "@/lib/money";
import { BUNDLED_IMAGES, CATEGORIES, type Message, type Order, type Product, type Stats, type Subscriber } from "@/lib/types";
import { Field, fieldClass } from "../store/ui";
import { Playbook } from "./Playbook";

type Tab = "overview" | "orders" | "products" | "inbox" | "playbook";

type Payload = {
  stripeLive: boolean;
  stats: Stats;
  orders: Order[];
  products: Product[];
  messages: Message[];
  subscribers: Subscriber[];
};

type Draft = {
  title: string;
  price: string;
  compareAt: string;
  supplierCost: string;
  category: string;
  active: boolean;
  image: string;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Orders" },
  { id: "products", label: "Products" },
  { id: "inbox", label: "Inbox" },
  { id: "playbook", label: "Playbook" },
];

const STATUS = [
  { id: "new", label: "New" },
  { id: "ordered", label: "Ordered from Supplier" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
];

function draftsFrom(products: Product[]): Record<string, Draft> {
  return Object.fromEntries(
    products.map((product) => [
      product.slug,
      {
        title: product.title,
        price: (product.priceCents / 100).toFixed(2),
        compareAt: (product.compareAtCents / 100).toFixed(2),
        supplierCost: (product.supplierCostCents / 100).toFixed(2),
        category: product.category,
        active: product.active,
        image: product.image,
      },
    ]),
  );
}

function playOrderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.36);
    });
  } catch {
    // ignore audio block
  }
}

function addressBlock(order: Order) {
  return [order.name, order.line1, order.line2, `${order.city}, ${order.state} ${order.postal}`, order.country, order.phone, order.email]
    .filter(Boolean)
    .join("\n");
}

export function AdminApp({ origin }: { origin: string }) {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [data, setData] = useState<Payload | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [tracking, setTracking] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [alertsOn, setAlertsOn] = useState(false);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const seenOrdersRef = useRef<Set<string> | null>(null);
  const [creating, setCreating] = useState({
    title: "",
    category: "Kitchen",
    price: "",
    compareAt: "",
    supplierCost: "",
    image: BUNDLED_IMAGES[0].src as string,
    blurb: "",
    benefits: "",
  });

  async function load() {
    const response = await fetch("/api/admin/bootstrap");
    const payload = (await response.json()) as Payload & { authed?: boolean };
    if (!response.ok || payload.authed === false) {
      setAuthed(false);
      setData(null);
      return;
    }
    if (seenOrdersRef.current === null) {
      seenOrdersRef.current = new Set(payload.orders.map((order) => order.id));
    }
    setData(payload);
    setDrafts(draftsFrom(payload.products));
    setTracking(Object.fromEntries(payload.orders.map((order) => [order.id, order.trackingNumber])));
    setAuthed(true);
  }

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      setAlertsOn(true);
    }
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!authed) return;
    const interval = window.setInterval(async () => {
      try {
        const response = await fetch("/api/admin/bootstrap");
        const payload = (await response.json()) as Payload & { authed?: boolean };
        if (!response.ok || payload.authed === false) return;
        const seen = seenOrdersRef.current ?? new Set<string>();
        const fresh = payload.orders.filter((order) => !seen.has(order.id));
        if (fresh.length > 0) {
          fresh.forEach((order) => seen.add(order.id));
          seenOrdersRef.current = seen;
          setNewOrderCount((count) => {
            const next = count + fresh.length;
            document.title = `(${next} NEW ORDER${next > 1 ? "S" : ""}) Kova Goods Admin`;
            return next;
          });
          playOrderChime();
          const latest = fresh[0];
          const summary = `${latest.name} · ${money(latest.totalCents)} (${latest.items.map((i) => `${i.qty}x ${i.title}`).join(", ")})`;
          setNotice(`New order received: ${latest.id} — ${summary}`);
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(`New Kova Goods Order (${money(latest.totalCents)})`, {
              body: summary,
            });
          }
        }
        setData(payload);
        setTracking((prev) => {
          const merged = { ...prev };
          for (const order of payload.orders) {
            if (!(order.id in merged)) merged[order.id] = order.trackingNumber;
          }
          return merged;
        });
      } catch {
        // ignore transient poll error
      }
    }, 30000);
    return () => window.clearInterval(interval);
  }, [authed]);

  async function enablePcAlerts() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotice("This browser does not support desktop notifications, but sound alerts will still play when this tab is open.");
      setAlertsOn(true);
      playOrderChime();
      return;
    }
    const result = await Notification.requestPermission();
    if (result === "granted") {
      setAlertsOn(true);
      playOrderChime();
      new Notification("Kova Goods PC Alerts Active", {
        body: "Keep this admin tab open and you will get an instant chime + desktop popup on every new order.",
      });
      setNotice("PC order alerts enabled! Keep this tab open to get instant popups and a chime on every new order.");
    } else {
      setNotice("Browser notifications were blocked. Allow notifications for kova-goods.onrender.com in your browser address bar.");
    }
  }

  function testPcAlert() {
    playOrderChime();
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      new Notification("Test Kova Goods Order ($49.99)", {
        body: "This is how new orders will pop up on your PC.",
      });
    }
    setNotice("Test alert triggered.");
  }

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoginError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setLoginError(body.error || "Could not sign in.");
      return;
    }
    setPin("");
    await load();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setData(null);
  }

  async function saveOrder(order: Order, fulfillmentStatus: string) {
    setNotice("");
    const response = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fulfillmentStatus, trackingNumber: tracking[order.id] ?? "" }),
    });
    if (!response.ok) {
      setNotice("Could not update that order.");
      return;
    }
    setNotice(`Saved ${order.id}.`);
    await load();
  }

  async function saveProduct(slug: string) {
    const draft = drafts[slug];
    if (!draft) return;
    setNotice("");
    const response = await fetch(`/api/admin/products/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setNotice(body.error || "Could not save the product.");
      return;
    }
    setNotice("Product saved.");
    await load();
  }

  async function addProduct(event: React.FormEvent) {
    event.preventDefault();
    setNotice("");
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creating),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setNotice(body.error || "Could not add the product.");
      return;
    }
    setCreating({ title: "", category: "Kitchen", price: "", compareAt: "", supplierCost: "", image: BUNDLED_IMAGES[0].src, blurb: "", benefits: "" });
    setNotice("Product added.");
    await load();
  }

  async function copyAddress(order: Order) {
    try {
      await navigator.clipboard.writeText(addressBlock(order));
      setNotice(`Copied the address for ${order.id}.`);
    } catch {
      setNotice("Clipboard is blocked in this browser. Select the address and copy it.");
    }
  }

  if (authed === null) {
    return <p className="px-5 py-16 text-sm text-stone-500">Loading the desk…</p>;
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <p className="text-[11px] uppercase tracking-[0.22em] text-stone-500">Kova Goods</p>
        <h1 className="mt-3 font-display text-4xl">Owner desk</h1>
        <p className="mt-3 text-sm leading-6 text-stone-600">Sign in with your admin PIN. The starter PIN is in your launch notes until you set ADMIN_PIN.</p>
        <form className="mt-6 space-y-4" onSubmit={login}>
          <Field label="PIN">
            <input type="password" inputMode="numeric" autoComplete="current-password" required className={fieldClass} value={pin} onChange={(event) => setPin(event.target.value)} />
          </Field>
          {loginError && <p className="text-sm text-clay">{loginError}</p>}
          <button type="submit" className="rounded-full bg-ink px-6 py-3 text-sm text-paper">Sign in</button>
        </form>
      </div>
    );
  }

  if (!data) return null;
  const profit = (order: Order) => order.totalCents - order.supplierCents;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-stone-500">Owner desk</p>
          <h1 className="mt-2 font-display text-4xl">Kova Goods</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!alertsOn ? (
            <button type="button" className="rounded-full bg-ink px-4 py-2 text-xs text-paper" onClick={enablePcAlerts}>
              Enable PC order alerts
            </button>
          ) : (
            <>
              <span className="rounded-full bg-moss/10 px-3 py-1.5 text-xs text-moss">PC alerts on (30s live check)</span>
              <button type="button" className="rounded-full border border-line bg-white px-3 py-1.5 text-xs" onClick={testPcAlert}>
                Test alert
              </button>
            </>
          )}
          <button type="button" className="text-sm underline" onClick={logout}>Sign out</button>
        </div>
      </div>

      <div className={`mt-5 rounded-3xl px-4 py-3 text-sm leading-6 ${data.stripeLive ? "bg-moss/10 text-moss" : "border border-amber-200 bg-amber-50"}`}>
        {data.stripeLive
          ? "Live Stripe Payments are active. New checkouts charge cards through Stripe and land here after payment."
          : "Demo Mode. STRIPE_SECRET_KEY is not set, so checkout saves test orders and does not charge a card. Add the secret on your host and redeploy to switch this banner to Live Stripe Payments."}
      </div>
      {notice && <p className="mt-3 text-sm">{notice}</p>}

      <div className="mt-5 flex gap-2 overflow-x-auto">
        {TABS.map((item) => (
          <button key={item.id} type="button" onClick={() => { setTab(item.id); if (item.id === "orders" && newOrderCount > 0) { setNewOrderCount(0); document.title = "Kova Goods"; } }} className={`shrink-0 rounded-full px-4 py-2 text-sm ${tab === item.id ? "bg-ink text-paper" : "border border-line bg-white"}`}>
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {[
            ["Revenue", money(data.stats.revenueCents)],
            ["Orders", String(data.stats.orderCount)],
            ["Est. net profit", money(data.stats.profitCents)],
            ["Average order", money(data.stats.averageOrderCents)],
            ["Email subscribers", String(data.stats.subscriberCount)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl border border-line bg-white p-4">
              <p className="text-xs uppercase tracking-wider text-stone-500">{label}</p>
              <p className="mt-2 font-display text-2xl">{value}</p>
            </div>
          ))}
          <p className="col-span-2 text-xs leading-5 text-stone-500 lg:col-span-5">
            Profit is the amount paid minus supplier cost on the items. It does not subtract supplier shipping or Stripe fees. {data.stats.demoOrderCount} demo {data.stats.demoOrderCount === 1 ? "order" : "orders"} and {data.stats.paidOrderCount} Stripe {data.stats.paidOrderCount === 1 ? "order" : "orders"} are included.
          </p>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          {data.orders.length === 0 && <p className="text-sm text-stone-600">No orders yet. A demo checkout will show up here.</p>}
          {data.orders.map((order) => (
            <article key={order.id} className="rounded-3xl border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{order.id}</p>
                  <p className="text-xs text-stone-500">{formatWhen(order.createdAt)} · {order.paymentMode === "stripe" ? "Paid with Stripe" : "Demo, not charged"}</p>
                </div>
                <p className="text-sm">Profit {money(profit(order))}</p>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="text-sm leading-6">
                  <p className="font-medium">{order.name}</p>
                  <p>{order.line1}</p>
                  {order.line2 && <p>{order.line2}</p>}
                  <p>{order.city}, {order.state} {order.postal}</p>
                  <p>{order.country}</p>
                  <p>{order.email}</p>
                  {order.phone && <p>{order.phone}</p>}
                  <button type="button" className="mt-2 text-xs underline" onClick={() => copyAddress(order)}>Copy address</button>
                </div>
                <ul className="space-y-3 text-sm">
                  {order.items.map((item) => (
                    <li key={item.slug}>
                      <p>{item.qty} × {item.title}</p>
                      <p className="text-xs text-stone-500">Supplier cost {money(item.supplierCents)} each</p>
                      <p className="mt-1 flex gap-3 text-xs">
                        <a className="underline" href={item.cjUrl} target="_blank" rel="noreferrer">CJdropshipping</a>
                        <a className="underline" href={item.aliUrl} target="_blank" rel="noreferrer">AliExpress</a>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <label className="text-sm">
                  <span className="mb-1 block text-xs text-stone-500">Status</span>
                  <select className={fieldClass} value={order.fulfillmentStatus} onChange={(event) => saveOrder(order, event.target.value)}>
                    {STATUS.map((status) => <option key={status.id} value={status.id}>{status.label}</option>)}
                  </select>
                </label>
                <label className="flex-1 text-sm">
                  <span className="mb-1 block text-xs text-stone-500">Tracking number</span>
                  <input className={fieldClass} value={tracking[order.id] ?? ""} onChange={(event) => setTracking((current) => ({ ...current, [order.id]: event.target.value }))} />
                </label>
                <button type="button" className="self-end rounded-full bg-ink px-4 py-3 text-sm text-paper" onClick={() => saveOrder(order, order.fulfillmentStatus)}>Save tracking</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === "products" && (
        <div className="mt-6 space-y-4">
          <form className="grid gap-3 rounded-3xl border border-line bg-white p-4 sm:grid-cols-2" onSubmit={addProduct}>
            <h2 className="font-display text-2xl sm:col-span-2">Add a product</h2>
            <Field label="Title"><input required className={fieldClass} value={creating.title} onChange={(event) => setCreating({ ...creating, title: event.target.value })} /></Field>
            <Field label="Category">
              <select className={fieldClass} value={creating.category} onChange={(event) => setCreating({ ...creating, category: event.target.value })}>
                {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </Field>
            <Field label="Retail price"><input required inputMode="decimal" className={fieldClass} value={creating.price} onChange={(event) => setCreating({ ...creating, price: event.target.value })} /></Field>
            <Field label="Compare-at price"><input required inputMode="decimal" className={fieldClass} value={creating.compareAt} onChange={(event) => setCreating({ ...creating, compareAt: event.target.value })} /></Field>
            <Field label="Supplier cost"><input required inputMode="decimal" className={fieldClass} value={creating.supplierCost} onChange={(event) => setCreating({ ...creating, supplierCost: event.target.value })} /></Field>
            <Field label="Photo">
              <select className={fieldClass} value={creating.image} onChange={(event) => setCreating({ ...creating, image: event.target.value })}>
                {BUNDLED_IMAGES.map((image) => <option key={image.src} value={image.src}>{image.label}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2"><Field label="Short description"><input className={fieldClass} value={creating.blurb} onChange={(event) => setCreating({ ...creating, blurb: event.target.value })} /></Field></div>
            <div className="sm:col-span-2"><Field label="Benefits, one per line"><textarea rows={3} className={fieldClass} value={creating.benefits} onChange={(event) => setCreating({ ...creating, benefits: event.target.value })} /></Field></div>
            <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm text-paper sm:col-span-2 sm:w-fit">Add product</button>
          </form>

          {data.products.map((product) => {
            const draft = drafts[product.slug];
            if (!draft) return null;
            return (
              <form key={product.slug} className="grid gap-3 rounded-3xl border border-line bg-white p-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); void saveProduct(product.slug); }}>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-wider text-stone-500">{product.slug}</p>
                  <p className="text-xs text-stone-500">Supplier search stays attached. Profit per unit is about {money(Math.round(Number(draft.price) * 100) - Math.round(Number(draft.supplierCost) * 100))} before fees.</p>
                </div>
                <Field label="Title"><input className={fieldClass} value={draft.title} onChange={(event) => setDrafts({ ...drafts, [product.slug]: { ...draft, title: event.target.value } })} /></Field>
                <Field label="Category">
                  <select className={fieldClass} value={draft.category} onChange={(event) => setDrafts({ ...drafts, [product.slug]: { ...draft, category: event.target.value } })}>
                    {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </Field>
                <Field label="Retail price"><input className={fieldClass} value={draft.price} onChange={(event) => setDrafts({ ...drafts, [product.slug]: { ...draft, price: event.target.value } })} /></Field>
                <Field label="Compare-at"><input className={fieldClass} value={draft.compareAt} onChange={(event) => setDrafts({ ...drafts, [product.slug]: { ...draft, compareAt: event.target.value } })} /></Field>
                <Field label="Supplier cost"><input className={fieldClass} value={draft.supplierCost} onChange={(event) => setDrafts({ ...drafts, [product.slug]: { ...draft, supplierCost: event.target.value } })} /></Field>
                <Field label="Photo">
                  <select className={fieldClass} value={draft.image} onChange={(event) => setDrafts({ ...drafts, [product.slug]: { ...draft, image: event.target.value } })}>
                    {BUNDLED_IMAGES.map((image) => <option key={image.src} value={image.src}>{image.label}</option>)}
                  </select>
                </Field>
                <label className="flex items-center gap-2 text-sm sm:col-span-2">
                  <input type="checkbox" checked={draft.active} onChange={(event) => setDrafts({ ...drafts, [product.slug]: { ...draft, active: event.target.checked } })} />
                  Visible on the store
                </label>
                <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm text-paper sm:w-fit">Save</button>
              </form>
            );
          })}
        </div>
      )}

      {tab === "inbox" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone-600">{data.subscribers.length} email subscribers</p>
            <a href="/api/admin/subscribers" className="rounded-full bg-ink px-4 py-2 text-sm text-paper">Export CSV</a>
          </div>
          {data.subscribers.length > 0 && (
            <ul className="rounded-3xl border border-line bg-white p-4 text-sm">
              {data.subscribers.map((subscriber) => (
                <li key={subscriber.email} className="flex justify-between gap-3 border-b border-line py-2 last:border-0">
                  <span>{subscriber.email}</span>
                  <span className="text-stone-500">{formatWhen(subscriber.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
          <h2 className="font-display text-2xl">Messages</h2>
          {data.messages.length === 0 && <p className="text-sm text-stone-600">No contact form messages yet.</p>}
          {data.messages.map((message) => (
            <article key={message.id} className="rounded-3xl border border-line bg-white p-4">
              <p className="text-xs text-stone-500">{formatWhen(message.createdAt)} · {message.email}</p>
              <h3 className="mt-1 font-medium">{message.subject}</h3>
              <p className="text-sm text-stone-500">{message.name}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{message.body}</p>
            </article>
          ))}
        </div>
      )}

      {tab === "playbook" && <div className="mt-6"><Playbook origin={origin} /></div>}
    </div>
  );
}
