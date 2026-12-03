import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase";
import type { Product } from "@/lib/types";

const normalize = (row: Product): Product => ({ ...row, rating: Number(row.rating) });

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .order("featured", { ascending: false })
    .order("name");
  if (error) throw new Error(`Failed to load products: ${error.message}`);
  return (data as Product[]).map(normalize);
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .eq("featured", true)
    .order("name")
    .limit(limit);
  if (error) throw new Error(`Failed to load featured products: ${error.message}`);
  return (data as Product[]).map(normalize);
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Failed to load product: ${error.message}`);
  return data ? normalize(data as Product) : null;
});

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .eq("category", product.category)
    .neq("id", product.id)
    .limit(limit);
  if (error) throw new Error(`Failed to load related products: ${error.message}`);
  return (data as Product[]).map(normalize);
}
