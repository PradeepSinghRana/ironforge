import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, PackageCheck, RotateCcw, Star, Truck } from "lucide-react";
import { AddToCart } from "@/components/add-to-cart";
import { FadeIn } from "@/components/fade-in";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getProductBySlug, getProducts, getRelatedProducts } from "@/lib/products";
import { CATEGORY_LABELS } from "@/lib/types";
import { STORE, cn, formatPrice } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product
    ? { title: product.name, description: product.description }
    : { title: "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);
  const compareAt = product.compare_at_price ?? 0;
  const onSale = compareAt > product.price;
  const soldOut = product.stock === 0;
  const lowStock = !soldOut && product.stock < STORE.lowStockThreshold;

  return (
    <div className="container-x py-10">
      <Link
        href="/shop"
        className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Back to shop
      </Link>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <FadeIn className="relative aspect-square overflow-hidden rounded-3xl border">
          <ProductImage product={product} sizes="(min-width: 1024px) 50vw, 100vw" iconClassName="size-32" />
        </FadeIn>

        <FadeIn delay={0.1} className="flex flex-col gap-6">
          <div className="space-y-3">
            <Badge variant="outline" className="uppercase tracking-wider">
              {CATEGORY_LABELS[product.category]}
            </Badge>
            <h1 className="font-display text-5xl leading-none tracking-wide sm:text-6xl">{product.name}</h1>
            <div className="flex items-center gap-1" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "size-4",
                    i < Math.round(product.rating) ? "fill-primary text-primary" : "text-muted-foreground/40",
                  )}
                />
              ))}
              <span className="ml-1 text-sm text-muted-foreground">{product.rating.toFixed(1)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold">{formatPrice(product.price)}</span>
            {onSale && (
              <>
                <span className="text-lg text-muted-foreground line-through">{formatPrice(compareAt)}</span>
                <Badge>Save {Math.round((1 - product.price / compareAt) * 100)}%</Badge>
              </>
            )}
          </div>

          <p className="leading-relaxed text-muted-foreground">{product.description}</p>

          <p
            className={cn(
              "flex items-center gap-2 text-sm font-medium",
              soldOut ? "text-destructive" : lowStock ? "text-amber-400" : "text-primary",
            )}
          >
            <span className="size-2 rounded-full bg-current" />
            {soldOut ? "Sold out, back soon" : lowStock ? `Only ${product.stock} left` : "In stock"}
          </p>

          <AddToCart product={product} />

          <Separator />

          <ul className="grid gap-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-3"><Truck className="size-4 text-primary" /> Free shipping on every order</li>
            <li className="flex items-center gap-3"><PackageCheck className="size-4 text-primary" /> Ships within 24 hours</li>
            <li className="flex items-center gap-3"><RotateCcw className="size-4 text-primary" /> 30-day returns on unopened items</li>
          </ul>
        </FadeIn>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-4xl tracking-wide">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((p, i) => (
              <FadeIn key={p.id} delay={i * 0.08} className="h-full">
                <ProductCard product={p} />
              </FadeIn>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
