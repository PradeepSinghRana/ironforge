import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase";

export const runtime = "nodejs";

const OrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Enter your full name").max(100),
    email: z.email("Enter a valid email address"),
    phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
    address: z.string().trim().min(5, "Enter your street address").max(300),
    city: z.string().trim().min(2, "Enter your city").max(100),
    postal_code: z.string().trim().min(3, "Enter your postal code").max(12),
  }),
  items: z
    .array(
      z.object({
        product_id: z.uuid(),
        quantity: z.number().int().min(1).max(99, "You can order up to 99 of each item"),
      }),
    )
    .min(1, "Your cart is empty")
    .max(50),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = OrderSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid order" }, { status: 400 });
  }

  // Prices come from Postgres, not the browser. place_order() locks rows,
  // checks stock and decrements it in one transaction.
  const { data, error } = await createAdminClient().rpc("place_order", {
    p_customer: parsed.data.customer,
    p_items: parsed.data.items,
  });

  if (error) {
    const isBusinessError = error.code === "P0001";
    if (!isBusinessError) console.error("place_order failed:", error);
    return NextResponse.json(
      { error: isBusinessError ? error.message : "Could not place your order. Please try again." },
      { status: isBusinessError ? 409 : 500 },
    );
  }

  return NextResponse.json({ orderId: data as string }, { status: 201 });
}
