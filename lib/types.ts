export const CATEGORIES = ["supplements", "equipment", "apparel", "accessories"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  supplements: "Supplements",
  equipment: "Equipment",
  apparel: "Apparel",
  accessories: "Accessories",
};

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** In paise: ₹1,299 = 129900 */
  price: number;
  compare_at_price: number | null;
  category: Category;
  image_url: string | null;
  stock: number;
  rating: number;
  featured: boolean;
  created_at: string;
};

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
