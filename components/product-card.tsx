"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Plus, Star } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cart } from "@/hooks/use-cart";
import { CATEGORY_LABELS, type Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;
  const compareAt = product.compare_at_price ?? 0;
  const onSale = compareAt > product.price;
  const href = `/products/${product.slug}`;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card"
    >
      <Link href={href} className="relative aspect-square overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
          <ProductImage product={product} />
        </div>
        <div className="absolute left-3 top-3 flex gap-2">
          {onSale && <Badge>Sale</Badge>}
          {soldOut && <Badge variant="secondary">Sold out</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="uppercase tracking-wider">{CATEGORY_LABELS[product.category]}</span>
          <span className="flex items-center gap-1">
            <Star className="size-3 fill-primary text-primary" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link href={href} className="font-medium leading-snug transition-colors hover:text-primary">
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold">{formatPrice(product.price)}</span>
            {onSale && <span className="text-sm text-muted-foreground line-through">{formatPrice(compareAt)}</span>}
          </div>
          <Button
            size="icon"
            aria-label={`Add ${product.name} to cart`}
            disabled={soldOut}
            onClick={() => cart.add(product)}
          >
            <Plus />
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
