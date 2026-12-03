import type { Metadata } from "next";
import { ShopCatalog } from "@/components/shop-catalog";
import { getProducts } from "@/lib/products";
import { isCategory } from "@/lib/types";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const products = await getProducts();
  const initialCategory = isCategory(category) ? category : "all";

  return (
    <div className="container-x py-12">
      <header className="mb-10">
        <h1 className="font-display text-6xl tracking-wide">Shop</h1>
        <p className="mt-2 text-muted-foreground">Everything you need for your next PR.</p>
      </header>
      <ShopCatalog key={initialCategory} products={products} initialCategory={initialCategory} />
    </div>
  );
}
