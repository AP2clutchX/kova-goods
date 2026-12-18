import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl">That page isn’t on the shelf</h1>
      <p className="mt-3 text-sm text-stone-600">The product may be hidden, or the link is old.</p>
      <Link href="/#shop" className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm text-paper">Back to the edit</Link>
    </div>
  );
}
