import "server-only";
import { createAdminClient } from "@/lib/supabase";
import { CATEGORIES, CATEGORY_LABELS, type Category, type OrderStatus } from "@/lib/types";
import { STORE } from "@/lib/utils";

type OrderRow = {
  id: string;
  customer_name: string;
  email: string;
  total: number;
  status: OrderStatus;
  created_at: string;
  order_items: { product_name: string; category: Category; quantity: number; unit_price: number }[];
};

const DAY_MS = 86_400_000;
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: STORE.timeZone });
const dayLabel = new Intl.DateTimeFormat(STORE.locale, {
  timeZone: STORE.timeZone,
  day: "numeric",
  month: "short",
});

export async function getDashboardData(days = 30) {
  const supabase = createAdminClient();
  const now = Date.now();
  const since = new Date(now - days * DAY_MS).toISOString();

  // PostgREST returns max 1000 rows per request by default.
  // At higher volume, move these aggregations into a SQL view or function.
  const [ordersRes, lowStockRes] = await Promise.all([
    supabase
      .from("orders")
      .select("id, customer_name, email, total, status, created_at, order_items(product_name, category, quantity, unit_price)")
      .gte("created_at", since)
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, name, slug, stock")
      .lt("stock", STORE.lowStockThreshold)
      .order("stock", { ascending: true }),
  ]);

  if (ordersRes.error) throw new Error(ordersRes.error.message);
  if (lowStockRes.error) throw new Error(lowStockRes.error.message);

  const orders = ordersRes.data as unknown as OrderRow[];
  const paid = orders.filter((o) => o.status !== "cancelled");

  const daily = new Map<string, { label: string; revenue: number; orders: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * DAY_MS);
    daily.set(dayKey.format(d), { label: dayLabel.format(d), revenue: 0, orders: 0 });
  }

  const categoryRevenue = new Map<Category, number>();
  const productStats = new Map<string, { name: string; units: number; revenue: number }>();
  let revenue = 0;
  let units = 0;

  for (const order of paid) {
    revenue += order.total;
    const bucket = daily.get(dayKey.format(new Date(order.created_at)));
    if (bucket) {
      bucket.revenue += order.total;
      bucket.orders += 1;
    }

    for (const item of order.order_items) {
      const line = item.quantity * item.unit_price;
      units += item.quantity;
      categoryRevenue.set(item.category, (categoryRevenue.get(item.category) ?? 0) + line);
      const stats = productStats.get(item.product_name) ?? { name: item.product_name, units: 0, revenue: 0 };
      stats.units += item.quantity;
      stats.revenue += line;
      productStats.set(item.product_name, stats);
    }
  }

  return {
    kpis: {
      revenue,
      orders: paid.length,
      avgOrderValue: paid.length ? Math.round(revenue / paid.length) : 0,
      units,
    },
    revenueByDay: [...daily.values()],
    salesByCategory: CATEGORIES.map((c) => ({
      category: CATEGORY_LABELS[c],
      revenue: categoryRevenue.get(c) ?? 0,
    })),
    topProducts: [...productStats.values()].sort((a, b) => b.units - a.units).slice(0, 5),
    recentOrders: orders.slice(0, 8),
    lowStock: (lowStockRes.data ?? []) as { id: string; name: string; slug: string; stock: number }[],
  };
}
