import { describe, expect, it } from "vitest";
import { completedOrdersSummary } from "./completedOrders";

describe("pedidos finalizados", () => {
  it("inclui apenas os pedidos entregues", () => {
    const orders = [
      { status: "ENTREGUE", product_price: 169.99 },
      { status: "PRONTO PARA ENTREGA", product_price: 900 },
      { status: "CANCELADO", product_price: 450 },
    ];
    expect(completedOrdersSummary(orders).delivered).toEqual([orders[0]]);
  });

  it("soma os valores dos pedidos entregues em centavos", () => {
    expect(completedOrdersSummary([
      { status: "ENTREGUE", product_price: 169.99 },
      { status: "ENTREGUE", product_price: 169.99 },
      { status: "ENTREGUE", product_price: 900 },
      { status: "ENTREGUE", product_price: null },
      { status: "EM PRODUÇÃO", product_price: 500 },
    ]).total).toBe(1239.98);
  });
});