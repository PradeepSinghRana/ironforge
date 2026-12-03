"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const HEADLINE = ["FORGE", "YOUR", "STRONGEST", "SELF"];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-48 mx-auto size-[42rem] rounded-full bg-primary/20 blur-3xl"
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />

      <div className="container-x relative flex flex-col items-center py-24 text-center md:py-36">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 rounded-full border bg-background/60 px-4 py-1 text-xs uppercase tracking-[0.25em] text-muted-foreground backdrop-blur"
        >
          New season · Strength collection
        </motion.p>

        <h1 className="font-display text-6xl leading-[0.9] tracking-wide sm:text-8xl lg:text-9xl">
          {HEADLINE.map((word, i) => (
            <motion.span
              key={word}
              className={cn("inline-block px-2", word === "STRONGEST" && "text-primary")}
              initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.15 + i * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.5 }}
          className="mt-6 max-w-xl text-lg text-muted-foreground"
        >
          Supplements, strength equipment and training apparel for people who show up every day.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="mt-10 flex flex-col gap-3 sm:flex-row"
        >
          <Link href="/shop" className={cn(buttonVariants({ size: "lg" }), "group h-12 px-8 text-base")}>
            Shop now <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/shop?category=supplements"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 px-8 text-base")}
          >
            Browse supplements
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
