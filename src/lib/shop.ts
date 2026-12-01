import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Product = Tables<"products"> & { promo_price?: number | null };
export type Order = Tables<"orders">;

export const SHOP_WHATSAPP = "5511933758166";
export const ORDER_STATUSES = ["PEDIDO RECEBIDO", "EM PRODUÇÃO", "PRONTO PARA ENTREGA", "SAIU PARA ENTREGA", "ENTREGUE", "CANCELADO"];

export const formatPrice = (v: number | null | undefined) =>
  v == null ? "" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDate = (d: string) => {
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
};

export async function fetchProducts(includeUnavailable = false) {
  let q = supabase.from("products").select("*").order("sort_order").order("created_at");
  if (!includeUnavailable) q = q.eq("available", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

type FichaData = Pick<Order, "order_number" | "product_name" | "honoree_name" | "sender_name" | "delivery_place" | "address" | "ribbon_text" | "delivery_date" | "delivery_time" | "responsible_name" | "phone" | "notes" | "status"> & { photo?: string };

export function buildFicha(o: FichaData) {
  return [
    "*NOVA ENCOMENDA DE COROA DE FLORES*",
    "",
    `*Número do pedido:* ${o.order_number}`,
    `*Modelo escolhido:* ${o.product_name}`,
    o.photo ? `*Foto da coroa:* ${o.photo}` : null,
    `*Nome do homenageado:* ${o.honoree_name}`,
    `*Nome de quem envia:* ${o.sender_name}`,
    `*Local de entrega:* ${o.delivery_place}`,
    `*Endereço:* ${o.address}`,
    `*Texto da faixa:* ${o.ribbon_text}`,
    `*Data da entrega:* ${formatDate(o.delivery_date)}`,
    `*Horário:* ${o.delivery_time}`,
    `*Responsável:* ${o.responsible_name}`,
    `*Telefone do responsável:* ${o.phone}`,
    `*Observações:* ${o.notes || "-"}`,
    "",
    `*Status:* ${o.status}.`,
  ].filter((l) => l !== null).join("\n");
}

export const waLink = (phone: string, text: string) => {
  let digits = phone.replace(/\D/g, "");
  if (digits.length <= 11) digits = `55${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};
