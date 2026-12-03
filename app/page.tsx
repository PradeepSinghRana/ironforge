import Link from "next/link";
import {
  ArrowRight, Backpack, BadgeCheck, Dumbbell, FlaskConical, RotateCcw, Shirt, Truck, type LucideIcon,
} from "lucide-react";
import { FadeIn } from "@/components/fade-in";
import { Hero } from "@/components/hero";
import { ProductCard } from "@/components/product-card";
import { buttonVariants } from "@/components/ui/button";
import { getFeaturedProducts } from "@/lib/products";
import { CATEGORY_LABELS, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

export const revalidate = 60;

const PERKS = [
  { icon: Truck, title: "Free shipping", text: "On every order, no minimum spend." },
  { icon: BadgeCheck, title: "Authentic products", text: "Sourced directly from brands." },
  { icon: RotateCcw, title: "30-day returns", text: "Unopened gear? Send it back." },
];

const TILES: { category: Category; icon: LucideIcon; blurb: string }[] = [
  { category: "supplements", icon: FlaskConical, blurb: "Protein, creatine, pre-workout" },
  { category: "equipment", icon: Dumbbell, blurb: "Barbells, dumbbells, kettlebells" },
  { category: "apparel", icon: Shirt, blurb: "Tees, shorts, hoodies" },
  { category: "accessories", icon: Backpack, blurb: "Belts, straps, shakers" },
];

export default async function HomePage() {
  const featured = await getFeaturedProducts(8);

  return (
    <>
      <Hero />

      <section className="border-b">
        <div className="container-x grid gap-6 py-8 sm:grid-cols-3">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <FadeIn>
          <h2 className="font-display text-5xl tracking-wide">Shop by category</h2>
        </FadeIn>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {TILES.map(({ category, icon: Icon, blurb }, i) => (
            <FadeIn key={category} delay={i * 0.08}>
              <Link
                href={`/shop?category=${category}`}
                className="group relative flex h-48 flex-col justify-between overflow-hidden rounded-2xl border bg-card p-6 transition-colors hover:border-primary/60"
              >
                <Icon
                  className="size-10 text-primary transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
                  strokeWidth={1.5}
                />
                <div>
                  <p className="font-display text-3xl tracking-wide">{CATEGORY_LABELS[category]}</p>
                  <p className="text-sm text-muted-foreground">{blurb}</p>
                </div>
                <ArrowRight className="absolute right-6 top-6 size-5 -translate-x-2 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x pb-20">
          <div className="flex items-end justify-between gap-4">
            <FadeIn>
              <h2 className="font-display text-5xl tracking-wide">Best sellers</h2>
            </FadeIn>
            <Link href="/shop" className="text-sm text-muted-foreground hover:text-primary">
              View all →
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {featured.map((product, i) => (
              <FadeIn key={product.id} delay={(i % 4) * 0.08} className="h-full">
                <ProductCard product={product} />
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      <section className="container-x pb-24">
        <FadeIn className="relative overflow-hidden rounded-3xl border bg-linear-to-br from-primary/20 via-card to-card p-10 md:p-16">
          <h2 className="max-w-xl font-display text-5xl leading-none tracking-wide md:text-6xl">
            Starting out? Build your home gym in one order.
          </h2>
          <p className="mt-4 max-w-lg text-muted-foreground">
            Dumbbells, bands and a belt cover most beginner programs, no commercial gym required.
          </p>
          <Link href="/shop?category=equipment" className={cn(buttonVariants({ size: "lg" }), "mt-8 h-12 px-8")}>
            Shop equipment
          </Link>
        </FadeIn>
      </section>
    </>
  );
}
