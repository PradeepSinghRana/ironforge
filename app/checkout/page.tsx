import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="container-x py-12">
      <h1 className="mb-8 font-display text-6xl tracking-wide">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}
