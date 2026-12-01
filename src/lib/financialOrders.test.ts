import { expect, it } from "vitest";
import { financialPeriod, financialSummary, saoPauloDate, type FinancialOrder } from "./financialOrders";

it("inclui o dia final completo no período de São Paulo", () => {
  expect(financialPeriod("2026-11-01", "2026-11-30")).toEqual({ from: "2026-11-01T03:00:00.000Z", until: "2026-12-01T03:00:00.000Z" });
  expect(saoPauloDate(new Date("2026-12-01T01:26:00Z"))).toBe("2026-11-30");
});
it("recusa período invertido ou incompleto", () => {
  expect(financialPeriod("2026-12-01", "2026-11-30")).toBeNull();
  expect(financialPeriod("", "2026-11-30")).toBeNull();
});
it("soma todos os pedidos do período em centavos e separa entregues e cancelados", () => {
  const orders = [{ product_price: 169.99, status: "ENTREGUE" }, { product_price: 169.99, status: "EM PRODUÇÃO" }, { product_price: 900, status: "CANCELADO" }, { product_price: null, status: "PEDIDO RECEBIDO" }] as FinancialOrder[];
  expect(financialSummary(orders)).toEqual({ total: 1239.98, delivered: 169.99, cancelled: 900, missing: 1 });
});