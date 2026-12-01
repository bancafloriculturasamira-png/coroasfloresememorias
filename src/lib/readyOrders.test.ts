import { expect, it } from "vitest";
import { readyOrders } from "./readyOrders";

it("mostra nos atalhos apenas pedidos PRONTO PARA ENTREGA", () => {
  const orders = [
    { order_number: 1001, status: "PRONTO PARA ENTREGA" },
    { order_number: 1002, status: "EM PRODUÇÃO" },
    { order_number: 1003, status: "SAIU PARA ENTREGA" },
    { order_number: 1004, status: "ENTREGUE" },
  ];
  expect(readyOrders(orders)).toEqual([orders[0]]);
});