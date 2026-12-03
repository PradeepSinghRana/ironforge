"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Dumbbell, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

const NAV = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop?category=supplements", label: "Supplements" },
  { href: "/shop?category=equipment", label: "Equipment" },
  { href: "/shop?category=apparel", label: "Apparel" },
  { href: "/shop?category=accessories", label: "Accessories" },
];

export function SiteHeader() {
  const { count, open } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2" aria-label="IronForge home">
          <Dumbbell className="size-6 text-primary" />
          <span className="font-display text-3xl tracking-wider">
            IRON<span className="text-primary">FORGE</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>

        <Button variant="outline" size="icon" className="relative" onClick={open} aria-label={`Open cart, ${count} items`}>
          <ShoppingBag />
          {count > 0 && (
            <motion.span
              key={count}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground"
            >
              {count}
            </motion.span>
          )}
        </Button>
      </div>
    </header>
  );
}
