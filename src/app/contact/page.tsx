import type { Metadata } from "next";
import { ContactForm } from "@/components/store/Forms";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <p className="text-[11px] uppercase tracking-[0.22em] text-stone-500">Contact</p>
      <h1 className="mt-3 font-display text-4xl">Write to us</h1>
      <p className="mt-3 text-sm leading-6 text-stone-600">
        Order questions, a damaged delivery, or a wholesale note — this form lands in the Kova admin inbox. Include your order ID if you have one. We read every message.
      </p>
      <ContactForm />
    </div>
  );
}
