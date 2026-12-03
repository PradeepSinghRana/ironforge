"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ShoppingBag } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/use-cart";
import { cn, formatPrice } from "@/lib/utils";

type Field = { name: string; label: string; type?: string; autoComplete: string; wide?: boolean };

const FIELDS: Field[] = [
  { name: "name", label: "Full name", autoComplete: "name", wide: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
  { name: "address", label: "Address", autoComplete: "street-address", wide: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "postal_code", label: "Postal code", autoComplete: "postal-code" },
];

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, hydrated } = useCart();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    setPending(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Something went wrong");
      router.push(`/checkout/success?order=${body.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setPending(false);
    }
  }

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-muted/40" />;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed py-20 text-center">
        <ShoppingBag className="size-12 text-muted-foreground" />
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Link href="/shop" className={buttonVariants()}>Browse the shop</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
      <Card>
        <CardHeader>
          <CardTitle>Shipping details</CardTitle>
          <CardDescription>We&apos;ll email you order updates.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.name} className={cn("grid gap-2", f.wide && "sm:col-span-2")}>
              <Label htmlFor={f.name}>{f.label}</Label>
              <Input id={f.name} name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} required />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle>Order summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-md">
                  <ProductImage product={item} sizes="56px" iconClassName="size-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
                </div>
                <span className="text-sm tabular-nums">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <Separator />
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-primary">Free</span>
            </div>
          </div>
          <Separator />
          <div className="flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <p className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
            Payment: cash on delivery. Final prices and stock are confirmed when you place the order.
          </p>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Lock />}
            {pending ? "Placing order…" : `Place order · ${formatPrice(subtotal)}`}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}
