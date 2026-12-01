type PricedOrder = { status: string; product_price: number | null };

export function completedOrdersSummary<T extends PricedOrder>(orders: T[]) {
  const delivered = orders.filter((order) => order.status === "ENTREGUE");
  const totalCents = delivered.reduce((total, order) => total + Math.round((order.product_price ?? 0) * 100), 0);
  return { delivered, total: totalCents / 100 };
}