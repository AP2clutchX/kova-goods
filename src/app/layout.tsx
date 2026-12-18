import type { Metadata } from "next";
import { headers } from "next/headers";
import { Fraunces, Outfit } from "next/font/google";
import { stripeLive } from "@/lib/auth";
import { listProducts } from "@/lib/db";
import { absoluteUrl, publicOriginFromHeaders } from "@/lib/origin";
import { Store } from "@/components/store/Store";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const origin = publicOriginFromHeaders(await headers());
  const image = absoluteUrl(origin, "/products/hero-turbosteam.jpg");
  const description =
    "Kova Goods is a small DTC shop for the December 2026 home, kitchen, and daily upgrades people are actually buying. Free express US shipping on orders $50+.";
  return {
    metadataBase: new URL(origin),
    title: {
      default: "Kova Goods — Viral Home & Kitchen Upgrades",
      template: "%s · Kova Goods",
    },
    description,
    verification: {
      google: "0VcEto7Km0a6tKliU6re6GPcyPg6Izx18W-5M6hGhXM",
    },
    openGraph: {
      title: "Kova Goods",
      description: "The December edit: steam, slice, grill, and the small upgrades that finish a room.",
      url: origin,
      siteName: "Kova Goods",
      type: "website",
      images: [{ url: image, alt: "TurboSteam Pro" }],
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const products = await listProducts(true);
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${fraunces.variable} antialiased`}>
        <Store products={products} stripeLive={stripeLive()}>
          {children}
        </Store>
      </body>
    </html>
  );
}
