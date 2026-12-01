import { expect, it } from "vitest";
import { formatDeliveryTime } from "./deliveryTime";

it("mostra o horário local de São Paulo na confirmação da entrega", () => {
  expect(formatDeliveryTime("2026-12-01T00:30:00Z")).toBe("30/11/2026, 21:30");
});