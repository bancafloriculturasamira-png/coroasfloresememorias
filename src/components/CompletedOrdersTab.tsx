import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import DeleteOrderButton from "@/components/DeleteOrderButton";
import { completedOrdersSummary } from "@/lib/completedOrders";
import { coroaImage } from "@/lib/coroaImages";
import { formatPrice, type Order, type Product } from "@/lib/shop";

async function fetchCompletedOrders() {
  const orders: Order[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from("orders").select("*")
      .eq("status", "ENTREGUE")
      .order("delivered_at", { ascending: false, nullsFirst: false })
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (error) throw error;
    orders.push(...data);
    if (data.length < pageSize) return orders;
  }
}

export default function CompletedOrdersTab({ products }: { products: Product[] }) {
  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["orders", "completed"], queryFn: fetchCompletedOrders, refetchInterval: 10000,
  });
  const { delivered, total } = completedOrdersSummary(data);
  if (isLoading) return <Loader2 className="w-6 h-6 animate-spin mx-auto" />;
  if (isError) return <div className="space-y-3 text-center py-10"><p>Não foi possível carregar os pedidos finalizados.</p><Button variant="outline" onClick={() => refetch()}>Tentar novamente</Button></div>;

  return (
    <section className="space-y-4">
      <h2 className="font-serif text-2xl font-semibold">Pedidos finalizados</h2>
      {delivered.length === 0 ? <p className="text-center text-muted-foreground py-10">Nenhum pedido entregue ainda.</p> : (
        <div className="grid gap-3">
          {delivered.map((order) => {
            const product = products.find((item) => item.id === order.product_id);
            const image = order.product_image || (product ? coroaImage(product) : "/placeholder.svg");
            return (
              <article key={order.id} className="bg-card border border-border rounded-lg p-4 flex gap-4 items-start">
                <img src={image} alt={order.product_name} className="w-14 h-16 object-cover rounded shrink-0" />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2"><strong>Nº {order.order_number}</strong><span className="font-semibold text-primary">{order.product_price == null ? "Valor não informado" : formatPrice(order.product_price)}</span></div>
                  <p className="text-sm break-words">{order.product_name} — {order.honoree_name}</p>
                  <p className="text-xs text-muted-foreground break-words">{order.delivery_place}</p>
                  <p className="text-sm">Recebido por: {order.delivered_to || "Não informado"}</p>
                  <p className="text-xs text-muted-foreground">{order.delivered_at ? `Entregue em ${new Date(order.delivered_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : "Horário da entrega não informado"}</p>
                  <DeleteOrderButton order={order} />
                </div>
              </article>
            );
          })}
        </div>
      )}
      <div className="border-t border-border pt-5 flex flex-wrap justify-between items-center gap-3">
        <div><p className="font-semibold">Valor total dos pedidos entregues</p><p className="text-sm text-muted-foreground">{delivered.length} pedido(s) finalizado(s)</p>{delivered.some((order) => order.product_price == null) && <p className="text-sm text-muted-foreground">Pedidos sem valor informado não entram na soma.</p>}</div>
        <strong className="text-2xl text-primary">{formatPrice(total)}</strong>
      </div>
    </section>
  );
}