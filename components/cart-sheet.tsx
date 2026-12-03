"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/hooks/use-cart";
import { cn, formatPrice } from "@/lib/utils";

export function CartSheet() {
  const { items, isOpen, setOpen, update, remove, subtotal, count } = useCart();
  const close = () => setOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle className="font-display text-3xl tracking-wide">Your cart</SheetTitle>
          <SheetDescription>
            {count === 0 ? "Nothing here yet." : `${count} item${count === 1 ? "" : "s"}`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <ShoppingBag className="size-12 text-muted-foreground" />
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Link href="/shop" onClick={close} className={buttonVariants()}>
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-5 overflow-y-auto p-4">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    className="flex gap-4"
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-lg">
                      <ProductImage product={item} sizes="80px" iconClassName="size-8" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={close}
                        className="truncate font-medium hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <span className="text-sm text-muted-foreground">{formatPrice(item.price)}</span>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-md border">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label="Decrease quantity"
                            onClick={() => update(item.id, item.quantity - 1)}
                          >
                            <Minus />
                          </Button>
                          <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label="Increase quantity"
                            disabled={item.quantity >= item.stock}
                            onClick={() => update(item.id, item.quantity + 1)}
                          >
                            <Plus />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => remove(item.id)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            <SheetFooter className="border-t">
              <div className="flex justify-between text-base font-medium">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <p className="text-sm text-muted-foreground">Free shipping on every order. Taxes included.</p>
              <Link href="/checkout" onClick={close} className={cn(buttonVariants({ size: "lg" }), "h-11 w-full")}>
                Checkout
              </Link>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
