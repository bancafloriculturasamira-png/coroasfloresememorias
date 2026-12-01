import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Order } from "@/lib/shop";
import DeleteOrderButton from "./DeleteOrderButton";

const mocks = vi.hoisted(() => ({ remove: vi.fn(), eq: vi.fn(), single: vi.fn(), toast: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ delete: mocks.remove }) } }));
const order = { id: "pedido-1003", order_number: 1003, product_name: "Coroa", honoree_name: "Teste", client_token: "token", product_price: 169.99, status: "ENTREGUE" } as Order;
beforeEach(() => {
  vi.clearAllMocks();
  mocks.remove.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ select: () => ({ single: mocks.single }) });
});
afterEach(cleanup);
function setup() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  client.setQueryData(["orders"], [order, { ...order, id: "outro" }]);
  client.setQueryData(["orders", "completed"], [order]);
  const deleted = vi.fn();
  render(<QueryClientProvider client={client}><DeleteOrderButton order={order} onDeleted={deleted} /></QueryClientProvider>);
  return { client, deleted };
}
it("não exclui antes da confirmação nem ao cancelar", () => {
  setup();
  fireEvent.click(screen.getByRole("button", { name: "Excluir pedido" }));
  expect(mocks.remove).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(mocks.remove).not.toHaveBeenCalled();
});
it("exclui somente o pedido confirmado e remove dos caches e totais", async () => {
  mocks.single.mockResolvedValue({ data: { id: order.id }, error: null });
  const { client, deleted } = setup();
  fireEvent.click(screen.getByRole("button", { name: "Excluir pedido" }));
  fireEvent.click(screen.getByRole("button", { name: "Excluir definitivamente" }));
  await waitFor(() => expect(deleted).toHaveBeenCalledOnce());
  expect(mocks.eq).toHaveBeenCalledWith("id", "pedido-1003");
  expect(client.getQueryData<Order[]>(["orders"])?.map((item) => item.id)).toEqual(["outro"]);
  expect(client.getQueryData(["orders", "completed"])).toEqual([]);
});
it("preserva o pedido quando a exclusão é negada", async () => {
  mocks.single.mockResolvedValue({ data: null, error: new Error("Acesso negado") });
  const { client, deleted } = setup();
  fireEvent.click(screen.getByRole("button", { name: "Excluir pedido" }));
  fireEvent.click(screen.getByRole("button", { name: "Excluir definitivamente" }));
  await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" })));
  expect(deleted).not.toHaveBeenCalled();
  expect(client.getQueryData(["orders", "completed"])).toEqual([order]);
});