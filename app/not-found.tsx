import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center gap-4 py-32 text-center">
      <p className="font-display text-8xl text-primary">404</p>
      <h1 className="text-2xl font-semibold">This page skipped leg day.</h1>
      <p className="text-muted-foreground">We couldn&apos;t find what you were looking for.</p>
      <Link href="/shop" className={buttonVariants()}>Back to the shop</Link>
    </div>
  );
}
