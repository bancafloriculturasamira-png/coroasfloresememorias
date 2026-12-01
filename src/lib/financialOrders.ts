export type FinancialOrder = {
  id: string;
  order_number: number;
  created_at: string;
  product_name: string;
  responsible_name: string;
  product_price: number | null;
  status: string;
};

export function saoPauloDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function financialPeriod(start: string, end: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || start > end) return null;
  const from = new Date(`${start}T00:00:00-03:00`);
  const until = new Date(`${end}T00:00:00-03:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(until.getTime())) return null;
  until.setUTCDate(until.getUTCDate() + 1);
  return { from: from.toISOString(), until: until.toISOString() };
}

export function financialSummary(orders: FinancialOrder[]) {
  const sum = (items: FinancialOrder[]) => items.reduce((total, order) => total + Math.round((order.product_price ?? 0) * 100), 0) / 100;
  return { total: sum(orders), delivered: sum(orders.filter((order) => order.status === "ENTREGUE")), cancelled: sum(orders.filter((order) => order.status === "CANCELADO")), missing: orders.filter((order) => order.product_price == null).length };
}