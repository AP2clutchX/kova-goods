"use client";

import { useState } from "react";
import { money, formatWhen } from "@/lib/money";
import { Field, fieldClass } from "./ui";

const STEPS = [
  { id: "new", label: "Processing" },
  { id: "ordered", label: "Ordered from Supplier" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
] as const;

type Tracked = {
  id: string;
  createdAt: string;
  fulfillmentStatus: (typeof STEPS)[number]["id"];
  trackingNumber: string;
  items: { title: string; qty: number }[];
  totalCents: number;
  paymentMode: string;
};

export function TrackForm() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Tracked | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setOrder(null);
    const response = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, email }),
    });
    const data = (await response.json()) as { order?: Tracked; error?: string };
    setPending(false);
    if (!response.ok || !data.order) {
      setError(data.error || "No order found.");
      return;
    }
    setOrder(data.order);
  }

  const stepIndex = order ? STEPS.findIndex((step) => step.id === order.fulfillmentStatus) : -1;

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <p className="text-[11px] uppercase tracking-[0.22em] text-stone-500">Order tracking</p>
      <h1 className="mt-3 font-display text-4xl">Where is it?</h1>
      <p className="mt-3 text-sm leading-6 text-stone-600">Use the order ID from your confirmation (KG-######) and the email from checkout.</p>
      <form className="mt-8 space-y-4" onSubmit={submit}>
        <Field label="Order ID"><input required className={fieldClass} value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="KG-104829" /></Field>
        <Field label="Email"><input required type="email" className={fieldClass} value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
        {error && <p className="text-sm text-clay">{error}</p>}
        <button type="submit" disabled={pending} className="rounded-full bg-ink px-6 py-3 text-sm text-paper disabled:opacity-60">
          {pending ? "Looking…" : "Check status"}
        </button>
      </form>
      {order && (
        <div className="mt-8 rounded-[2rem] border border-line bg-white p-5">
          <p className="text-sm text-stone-500">{order.id} · {formatWhen(order.createdAt)}</p>
          <ol className="mt-4 space-y-3">
            {STEPS.map((step, index) => (
              <li key={step.id} className={`flex items-center gap-3 text-sm ${index <= stepIndex ? "text-ink" : "text-stone-400"}`}>
                <span className={`h-2.5 w-2.5 rounded-full ${index <= stepIndex ? "bg-ink" : "bg-line"}`} />
                {step.label}
              </li>
            ))}
          </ol>
          {order.trackingNumber && (
            <p className="mt-4 text-sm">Tracking number: <span className="font-medium">{order.trackingNumber}</span></p>
          )}
          <ul className="mt-4 space-y-1 text-sm text-stone-600">
            {order.items.map((item) => (
              <li key={item.title}>{item.qty} × {item.title}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm">Total {money(order.totalCents)} · {order.paymentMode === "demo" ? "Demo order" : "Paid"}</p>
        </div>
      )}
    </div>
  );
}

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  function set(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setStatus("");
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setStatus(data.error || "Could not send that.");
      return;
    }
    setForm({ name: "", email: "", subject: "", message: "" });
    setStatus("Message received. It is waiting in the Kova admin inbox.");
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={submit}>
      <Field label="Name"><input required className={fieldClass} value={form.name} onChange={(event) => set("name", event.target.value)} /></Field>
      <Field label="Email"><input required type="email" className={fieldClass} value={form.email} onChange={(event) => set("email", event.target.value)} /></Field>
      <Field label="Subject"><input required className={fieldClass} value={form.subject} onChange={(event) => set("subject", event.target.value)} /></Field>
      <Field label="Message"><textarea required rows={6} className={fieldClass} value={form.message} onChange={(event) => set("message", event.target.value)} /></Field>
      {status && <p className="text-sm">{status}</p>}
      <button type="submit" disabled={pending} className="rounded-full bg-ink px-6 py-3 text-sm text-paper disabled:opacity-60">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
