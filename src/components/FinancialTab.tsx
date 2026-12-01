import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/shop";
import { financialPeriod, financialSummary, saoPauloDate, type FinancialOrder } from "@/lib/financialOrders";

async function fetchFinancialOrders(start: string, end: string) {
  const period = financialPeriod(start, end);
  if (!period) throw new Error("Informe um período válido.");
  const orders: FinancialOrder[] = [];
  const size = 500;
  for (let offset = 0; ; offset += size) {
    const { data, error } = await supabase.from("orders")
      .select("id,order_number,created_at,product_name,responsible_name,product_price,status")
      .gte("created_at", period.from).lt("created_at", period.until)
      .order("created_at", { ascending: false }).order("id").range(offset, offset + size - 1);
    if (error) throw error;
    orders.push(...data);
    if (data.length < size) return orders;
  }
}

export default function FinancialTab() {
  const today = saoPauloDate();
  const [start, setStart] = useState(`${today.slice(0, 7)}-01`);
  const [end, setEnd] = useState(today);
  const valid = Boolean(financialPeriod(start, end));
  const { data = [], isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["orders", "financial", start, end], queryFn: () => fetchFinancialOrders(start, end), enabled: valid, refetchInterval: 10000,
  });
  const summary = financialSummary(data);
  const preset = (month: boolean) => { setStart(month ? `${today.slice(0, 7)}-01` : today); setEnd(today); };
  return <section className="space-y-6">
    <div className="flex flex-wrap justify-between items-center gap-3">
      <h2 className="font-serif text-2xl font-semibold">Financeiro</h2>
      <Button variant="outline" size="icon" title="Atualizar financeiro" aria-label="Atualizar financeiro" disabled={!valid || isFetching} onClick={() => refetch()}><RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} /></Button>
    </div>
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-full sm:w-auto"><Label htmlFor="financial-start">Pedidos a partir de</Label><Input id="financial-start" type="date" value={start} onChange={(event) => setStart(event.target.value)} className="mt-1" /></div>
      <div className="w-full sm:w-auto"><Label htmlFor="financial-end">Até</Label><Input id="financial-end" type="date" value={end} onChange={(event) => setEnd(event.target.value)} className="mt-1" /></div>
      <Button variant="outline" onClick={() => preset(false)}><CalendarDays className="w-4 h-4 mr-2" />Hoje</Button>
      <Button variant="outline" onClick={() => preset(true)}>Este mês</Button>
    </div>
    {!valid ? <p role="alert" className="text-destructive">Informe as datas; a data final deve ser igual ou posterior à inicial.</p> : isLoading ? <div className="py-10 flex justify-center"><Loader2 aria-label="Carregando financeiro" className="w-6 h-6 animate-spin" /></div> : isError ? <div className="space-y-3"><p role="alert">Não foi possível carregar o financeiro.</p><Button variant="outline" onClick={() => refetch()}>Tentar novamente</Button></div> : <>
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-border py-5">
        <div><dt className="text-sm text-muted-foreground">Valor total dos pedidos do período</dt><dd className="text-2xl font-semibold text-primary" data-testid="financial-total">{formatPrice(summary.total)}</dd><p className="text-sm text-muted-foreground">{data.length} pedido(s), incluindo cancelados</p></div>
        <div><dt className="text-sm text-muted-foreground">Pedidos entregues</dt><dd className="text-xl font-semibold">{formatPrice(summary.delivered)}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Pedidos cancelados</dt><dd className="text-xl font-semibold">{formatPrice(summary.cancelled)}</dd></div>
      </dl>
      {summary.missing > 0 && <p className="text-sm text-muted-foreground">{summary.missing} pedido(s) sem valor informado, fora da soma.</p>}
      <div className="border-b border-border pb-4"><h3 className="font-semibold">Formas de pagamento</h3><p className="text-sm text-muted-foreground">Não informado · {data.length} pedido(s) · {formatPrice(summary.total)}</p><p className="text-sm text-muted-foreground">Os pedidos ainda não possuem registro da forma de pagamento. Os valores acima são de encomendas, não de pagamentos confirmados.</p></div>
      {data.length === 0 ? <p className="text-center text-muted-foreground py-10">Nenhum pedido neste período.</p> : <div className="overflow-x-auto">
        <table className="w-full text-sm text-left"><caption className="text-left font-semibold pb-3">Pedidos do período · data da encomenda</caption>
          <thead className="border-b border-border text-muted-foreground"><tr>{["Pedido", "Data", "Modelo / responsável", "Status", "Pagamento", "Valor"].map((label) => <th key={label} className="py-3 pr-4 font-medium whitespace-nowrap">{label}</th>)}</tr></thead>
          <tbody>{data.map((order) => <tr key={order.id} className="border-b border-border"><td className="py-3 pr-4 font-semibold whitespace-nowrap">Nº {order.order_number}</td><td className="py-3 pr-4 whitespace-nowrap">{new Date(order.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}</td><td className="py-3 pr-4 min-w-48"><p>{order.product_name}</p><p className="text-muted-foreground">{order.responsible_name}</p></td><td className="py-3 pr-4 whitespace-nowrap">{order.status}</td><td className="py-3 pr-4 whitespace-nowrap">Não informado</td><td className="py-3 whitespace-nowrap font-semibold">{order.product_price == null ? "Não informado" : formatPrice(order.product_price)}</td></tr>)}</tbody>
        </table>
      </div>}
    </>}
  </section>;
}