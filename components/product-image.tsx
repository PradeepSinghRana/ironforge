import Image from "next/image";
import { Backpack, Dumbbell, FlaskConical, Shirt, type LucideIcon } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS: Record<Category, LucideIcon> = {
  supplements: FlaskConical,
  equipment: Dumbbell,
  apparel: Shirt,
  accessories: Backpack,
};

function hueFrom(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
  return h;
}

type Props = {
  product: Pick<Product, "name" | "image_url" | "category">;
  sizes?: string;
  iconClassName?: string;
};

/** Parent element must be positioned (relative/absolute). */
export function ProductImage({ product, sizes = "(min-width: 1024px) 25vw, 50vw", iconClassName }: Props) {
  if (product.image_url) {
    return <Image src={product.image_url} alt={product.name} fill sizes={sizes} className="object-cover" />;
  }

  const Icon = ICONS[product.category] ?? Dumbbell;
  const hue = hueFrom(product.name);

  return (
    <div
      role="img"
      aria-label={product.name}
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background: `radial-gradient(circle at 30% 20%, oklch(0.32 0.06 ${hue}), oklch(0.16 0.01 ${hue}) 70%)`,
      }}
    >
      <div className="absolute inset-0 opacity-15 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:18px_18px]" />
      <Icon className={cn("relative size-16 text-primary", iconClassName)} strokeWidth={1.25} />
    </div>
  );
}
