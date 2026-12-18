# Kova Goods

A small direct-to-consumer shop for the December 2026 home, kitchen, and daily-upgrade edit. Orders, products, messages, and email subscribers are stored in SQLite (`data/kova.sqlite`) unless `DATABASE_URL` is a Postgres connection string.

## Run

```bash
npm install
npm run dev
```

The app listens on `0.0.0.0` and `$PORT` (port 3000 locally).

## Owner desk

Open `/admin`. The starter PIN is `2026` until you set `ADMIN_PIN`.

## Payments

- Set `STRIPE_SECRET_KEY` to turn on Stripe Checkout. Customers enter email, shipping, and payment on Stripe, then return to `/order-success`.
- Leave it unset to use Demo Checkout. Demo orders are saved and labeled in `/admin`, and no card is charged.

Copy `.env.example` to `.env.local` for local secrets. Do not commit real keys.

Set `PUBLIC_URL` to the live site origin (for example `https://kova-goods.onrender.com`). The product feed, sitemap, and product meta tags use it. If it is unset, those URLs follow the request host.

## Search

`/feed.xml` is a Google Merchant Center and Bing Shopping product feed. `/sitemap.xml` lists the homepage, product pages, tracking, and policy pages. `/robots.txt` points crawlers at the sitemap. The Playbook tab in `/admin` has the copy buttons and the Merchant Center steps.

## Fulfillment

Each order in `/admin` links to a CJdropshipping search and an AliExpress search for that item. The Playbook tab walks through the supplier steps, three short-form video scripts, and how to switch on live Stripe.
