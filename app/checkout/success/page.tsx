import type { Metadata } from "next";
import { OrderSuccess } from "@/components/order-success";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const orderRef = order ? order.slice(0, 8).toUpperCase() : null;

  return (
    <div className="container-x">
      <OrderSuccess orderRef={orderRef} />
    </div>
  );
}
