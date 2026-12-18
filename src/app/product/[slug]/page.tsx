import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/store/ProductView";
import { getProduct, listProducts } from "@/lib/db";
import { absoluteUrl, publicOriginFromHeaders } from "@/lib/origin";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product || !product.active) return { title: "Product" };
  const origin = publicOriginFromHeaders(await headers());
  const url = absoluteUrl(origin, `/product/${product.slug}`);
  const image = absoluteUrl(origin, product.image);
  const title = `${product.title} · Kova Goods`;
  return {
    title: product.title,
    description: product.blurb,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: product.blurb,
      url,
      siteName: "Kova Goods",
      type: "website",
      images: [{ url: image, alt: product.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: product.blurb,
      images: [image],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product || !product.active) notFound();
  const products = await listProducts(true);
  const related = products.filter((item) => item.slug !== product.slug && item.category === product.category).slice(0, 4);
  const filler = products.filter((item) => item.slug !== product.slug && !related.some((row) => row.slug === item.slug)).slice(0, 4 - related.length);
  const origin = publicOriginFromHeaders(await headers());
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images.map((image) => absoluteUrl(origin, image)),
    description: product.description || product.blurb,
    sku: product.slug,
    brand: { "@type": "Brand", name: "Kova Goods" },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(origin, `/product/${product.slug}`),
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductView product={product} related={[...related, ...filler]} />
    </>
  );
}
