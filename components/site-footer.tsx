import Link from "next/link";
import { Dumbbell } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="container-x flex flex-col gap-6 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Dumbbell className="size-5 text-primary" />
          <span className="font-display text-2xl tracking-wider text-foreground">IRONFORGE</span>
        </div>
        <nav className="flex gap-6">
          <Link href="/shop" className="hover:text-foreground">Shop</Link>
          <Link href="/checkout" className="hover:text-foreground">Checkout</Link>
          <Link href="/admin" className="hover:text-foreground">Admin</Link>
        </nav>
        <p>© {new Date().getFullYear()} IronForge</p>
      </div>
    </footer>
  );
}
