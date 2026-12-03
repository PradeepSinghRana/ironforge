import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Package, ShoppingCart, TrendingUp, Wallet } from "lucide-react";
import { CategoryChart, RevenueChart } from "@/components/admin/charts";
import { FadeIn } from "@/components/fade-in";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getDashboardData } from "@/lib/dashboard";
import type { OrderStatus } from "@/lib/types";
import { STORE, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const STATUS_VARIANT: Record<OrderStatus, "default" | "secondary" | "outline" | "destructive"> = {
  delivered: "default",
  shipped: "secondary",
  processing: "secondary",
  pending: "outline",
  cancelled: "destructive",
};

const dateFormat = new Intl.DateTimeFormat(STORE.locale, {
  timeZone: STORE.timeZone,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export default async function AdminPage() {
  const { kpis, revenueByDay, salesByCategory, topProducts, recentOrders, lowStock } = await getDashboardData(30);

  const cards = [
    { label: "Revenue", value: formatPrice(kpis.revenue), icon: Wallet },
    { label: "Orders", value: kpis.orders.toLocaleString(STORE.locale), icon: ShoppingCart },
    { label: "Avg. order value", value: formatPrice(kpis.avgOrderValue), icon: TrendingUp },
    { label: "Units sold", value: kpis.units.toLocaleString(STORE.locale), icon: Package },
  ];

  return (
    <div className="container-x space-y-6 py-12">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-6xl tracking-wide">Dashboard</h1>
          <p className="text-muted-foreground">Store performance over the last 30 days.</p>
        </div>
        <Link href="/" className="text-sm text-muted-foreground hover:text-primary">View store →</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }, i) => (
          <FadeIn key={label} delay={i * 0.06}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardDescription>{label}</CardDescription>
                <Icon className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold tabular-nums">{value}</p>
              </CardContent>
            </Card>
          </FadeIn>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Revenue</CardTitle>
              <CardDescription>Daily revenue, cancelled orders excluded</CardDescription>
            </CardHeader>
            <CardContent>
              <RevenueChart data={revenueByDay} />
            </CardContent>
          </Card>
        </FadeIn>
        <FadeIn delay={0.1}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Sales by category</CardTitle>
              <CardDescription>Revenue per category</CardDescription>
            </CardHeader>
            <CardContent>
              <CategoryChart data={salesByCategory} />
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Recent orders</CardTitle>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No orders yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="hidden md:table-cell">Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentOrders.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell className="font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</TableCell>
                        <TableCell>
                          <p className="font-medium">{o.customer_name}</p>
                          <p className="text-xs text-muted-foreground">{o.email}</p>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">
                          {dateFormat.format(new Date(o.created_at))}
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_VARIANT[o.status]} className="capitalize">{o.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{formatPrice(o.total)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </FadeIn>

        <div className="flex flex-col gap-4">
          <FadeIn delay={0.1}>
            <Card>
              <CardHeader>
                <CardTitle>Top products</CardTitle>
                <CardDescription>By units sold</CardDescription>
              </CardHeader>
              <CardContent>
                {topProducts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No sales yet.</p>
                ) : (
                  <ol className="space-y-3">
                    {topProducts.map((p, i) => (
                      <li key={p.name} className="flex items-center gap-3 text-sm">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          {i + 1}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{p.name}</span>
                        <span className="tabular-nums text-muted-foreground">{p.units} sold</span>
                      </li>
                    ))}
                  </ol>
                )}
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.15}>
            <Card>
              <CardHeader className="flex flex-row items-center gap-2">
                <AlertTriangle className="size-4 text-amber-400" />
                <CardTitle>Low stock</CardTitle>
              </CardHeader>
              <CardContent>
                {lowStock.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Everything is well stocked.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {lowStock.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3">
                        <Link href={`/products/${p.slug}`} className="truncate hover:text-primary">{p.name}</Link>
                        <Badge variant={p.stock === 0 ? "destructive" : "outline"}>
                          {p.stock === 0 ? "Sold out" : `${p.stock} left`}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
