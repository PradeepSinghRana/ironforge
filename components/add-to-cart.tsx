"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cart } from "@/hooks/use-cart";
import type { Product } from "@/lib/types";

export function AddToCart({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const soldOut = product.stock === 0;

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="flex items-center justify-between rounded-md border">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Decrease quantity"
          disabled={soldOut || qty <= 1}
          onClick={() => setQty((q) => Math.max(1, q - 1))}
        >
          <Minus />
        </Button>
        <span className="w-10 text-center tabular-nums" aria-live="polite">{qty}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Increase quantity"
          disabled={soldOut || qty >= product.stock}
          onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
        >
          <Plus />
        </Button>
      </div>
      <Button size="lg" className="h-11 flex-1" disabled={soldOut} onClick={() => cart.add(product, qty)}>
        <ShoppingCart /> {soldOut ? "Sold out" : "Add to cart"}
      </Button>
    </div>
  );
}
