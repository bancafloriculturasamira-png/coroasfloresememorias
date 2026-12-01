import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import type { Order } from "@/lib/shop";
import OrderEditor from "./OrderEditor";

const mocks = vi.hoisted(() => ({ update: vi.fn(), saved: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ update: mocks.update }) } }));

it("salva os dados editáveis do pedido sem alterar preço, status ou cliente", async () => {
  const saved = { id: "pedido", honoree_name: "Maria", ribbon_text: "Saudades", delivery_place: "Cemitério", address: "Rua A", delivery_date: "2026-12-01", delivery_time: "15:30" };
  const single = vi.fn().mockResolvedValue({ data: saved, error: null });
  mocks.update.mockReturnValue({ eq: () => ({ select: () => ({ single }) }) });
  render(<QueryClientProvider client={new QueryClient()}><OrderEditor order={{ ...saved, honoree_name: "João", client_token: "token", status: "PEDIDO RECEBIDO", product_price: 169.99 } as Order} onSaved={mocks.saved} /></QueryClientProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Editar pedido" }));
  fireEvent.change(screen.getByLabelText("Nome do falecido"), { target: { value: " Maria " } });
  fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
  await waitFor(() => expect(mocks.saved).toHaveBeenCalledWith(saved));
  expect(mocks.update).toHaveBeenCalledWith({ honoree_name: "Maria", ribbon_text: "Saudades", delivery_place: "Cemitério", address: "Rua A", delivery_date: "2026-12-01", delivery_time: "15:30" });
});