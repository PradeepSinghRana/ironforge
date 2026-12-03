"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { cart } from "@/hooks/use-cart";

export function OrderSuccess({ orderRef }: { orderRef: string | null }) {
  useEffect(() => {
    cart.clear();
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 py-24 text-center">
      <motion.svg
        viewBox="0 0 52 52"
        className="size-24 text-primary"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3" />
        <motion.path
          d="M15 27l7 7 15-15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
        />
      </motion.svg>

      <h1 className="font-display text-6xl tracking-wide">Order placed</h1>
      {orderRef && (
        <p className="text-muted-foreground">
          Order reference <span className="font-mono text-foreground">#{orderRef}</span>
        </p>
      )}
      <p className="max-w-md text-muted-foreground">
        Thanks for training with us. We&apos;ll email you as soon as it ships.
      </p>
      <Link href="/shop" className={buttonVariants({ size: "lg" })}>
        Keep shopping
      </Link>
    </div>
  );
}
