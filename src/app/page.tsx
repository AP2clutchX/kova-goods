import { HomeView } from "@/components/store/HomeView";
import { listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await listProducts(true);
  return <HomeView products={products} />;
}
