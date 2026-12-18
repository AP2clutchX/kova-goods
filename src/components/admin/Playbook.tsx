"use client";

import { useState } from "react";

function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      input.setAttribute("readonly", "true");
      input.style.position = "fixed";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      const ok = document.execCommand("copy");
      input.remove();
      if (!ok) return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
      <code className="min-w-0 flex-1 break-all rounded-2xl bg-paper px-3 py-2 text-xs text-ink">{url}</code>
      <button type="button" onClick={copy} className="shrink-0 self-start rounded-full bg-ink px-4 py-2 text-xs text-paper sm:self-auto">
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export function Playbook({ origin }: { origin: string }) {
  const feedUrl = `${origin}/feed.xml`;
  const sitemapUrl = `${origin}/sitemap.xml`;

  return (
    <div className="space-y-8 text-sm leading-7 text-stone-700">
      <section className="rounded-3xl border-2 border-ink bg-white p-5 sm:p-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-clay">No social posts required</p>
        <h2 className="mt-2 font-display text-2xl text-ink">Free Google &amp; Bing Shopping Traffic (No Social Media Needed)</h2>
        <p className="mt-2">
          Shoppers searching Google or Bing can land on a product page and buy. Submit these two URLs once. The feed lists every active product, with prices and photos from this store.
        </p>
        <p className="mt-4 font-medium text-ink">Product feed</p>
        <CopyLink url={feedUrl} />
        <p className="mt-4 font-medium text-ink">Sitemap</p>
        <CopyLink url={sitemapUrl} />
        <ol className="mt-5 list-decimal space-y-3 pl-5">
          <li>Open Google Merchant Center, add Kova Goods, and verify this website.</li>
          <li>Add a primary feed for the United States and English. Choose Scheduled fetch and paste the product feed URL.</li>
          <li>When the feed shows no errors, turn on free listings. Submit the same feed URL in Microsoft Merchant Center so Bing Shopping can use it too.</li>
        </ol>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <h2 className="font-display text-2xl text-ink">When an order arrives</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5">
          <li>Open the Orders tab. A new sale shows as <span className="font-medium text-ink">New</span>, with the customer’s name, email, phone, and full shipping address.</li>
          <li>Copy the address. On CJdropshipping or AliExpress, open the product link on that line and order the exact item.</li>
          <li>Paste the customer’s address as the shipping address. Do not include a packing slip that shows your retail price. You are the seller; the supplier only ships.</li>
          <li>Pay the supplier with your own card. The customer already paid you (or, in Demo Mode, the order is a practice run and nobody was charged).</li>
          <li>Set the status to <span className="font-medium text-ink">Ordered from Supplier</span>. The customer’s Track page moves with you.</li>
          <li>When the supplier emails a tracking number, paste it into the order and set the status to <span className="font-medium text-ink">Shipped</span>.</li>
          <li>When the carrier shows delivery, mark <span className="font-medium text-ink">Delivered</span>. Estimated profit on the card is what the customer paid minus the supplier cost stored on the product. It does not subtract the supplier’s shipping, so treat it as a floor, not a tax return.</li>
        </ol>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <h2 className="font-display text-2xl text-ink">Film these three first</h2>
        <p className="mt-2">Shoot vertical, 15–25 seconds, with the product in your own kitchen. Text on screen does the talking. End every video with “Kova Goods, code KOVA15.”</p>
        <div className="mt-4 space-y-5">
          <div>
            <h3 className="font-medium text-ink">TurboSteam Pro</h3>
            <p className="mt-1"><span className="text-ink">Hook:</span> “I stopped buying kitchen cleaner. Watch the grout.”</p>
            <p><span className="text-ink">Shots:</span> dirty stovetop, steam on, wipe once, reveal. Cut to the tank so people see it’s just water. Hold the price on screen for the last two seconds.</p>
            <p><span className="text-ink">Line:</span> “Pressurized steam. No chemicals. On sale at Kova Goods — code KOVA15.”</p>
          </div>
          <div>
            <h3 className="font-medium text-ink">SpinChef Grater</h3>
            <p className="mt-1"><span className="text-ink">Hook:</span> “Parmesan in eight seconds and my knuckles are fine.”</p>
            <p><span className="text-ink">Shots:</span> a wedge of cheese, the crank, a fluffy pile, then a quick flash of the other blades. Keep the suction base in frame so it doesn’t look handheld-wobbly.</p>
            <p><span className="text-ink">Line:</span> “Five blades, one crank. Kova Goods, code KOVA15.”</p>
          </div>
          <div>
            <h3 className="font-medium text-ink">SmokeFree Indoor Grill</h3>
            <p className="mt-1"><span className="text-ink">Hook:</span> “Grilling a steak in my apartment at 11pm.”</p>
            <p><span className="text-ink">Shots:</span> the closed lid, a glance at the quiet smoke alarm, then the cut. Don’t claim the kitchen will be scent-free. Say the lid traps the splatter.</p>
            <p><span className="text-ink">Line:</span> “Indoor grill, glass lid, no project. Kova Goods, code KOVA15.”</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <h2 className="font-display text-2xl text-ink">Live Stripe and first traffic</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5">
          <li>Create a Stripe account and copy the secret key (use a test key first if you want a dress rehearsal, then the live key).</li>
          <li>Add it as the environment variable <span className="font-medium text-ink">STRIPE_SECRET_KEY</span> in your host’s secrets. Don’t paste it into the code or into chat.</li>
          <li>Redeploy. This banner switches from Demo Mode to Live Stripe Payments. Place one small real order to your own address and refund it in Stripe.</li>
          <li>Change <span className="font-medium text-ink">ADMIN_PIN</span> from the starter PIN before you send traffic. The starter PIN is only there so you can sign in today.</li>
          <li>Post the TurboSteam video with the store link in your bio. Reply to every comment the first day. The next morning, post SpinChef. Check this dashboard before lunch and fulfill anything that landed.</li>
          <li>If an order is over $50, the customer was promised free express US shipping. Buy the supplier’s tracked option, not the slowest untracked one.</li>
        </ol>
      </section>
    </div>
  );
}
