import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/shop";
import { formatDeliveryTime } from "@/lib/deliveryTime";

const Acompanhar = () => {
  const { token = "" } = useParams();
  const valid = /^[0-9a-f-]{36}$/i.test(token);
  const { data, isLoading } = useQuery({
    queryKey: ["tracking", token], enabled: valid, refetchInterval: 30000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_order_delivery_tracking", { _token: token });
      if (error) throw error;
      return data[0] ?? null;
    },
  });
  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="container mx-auto px-4 pt-40 md:pt-32 pb-20 max-w-2xl text-center">
        {valid && isLoading ? <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /> : !data ? (
          <div className="space-y-4 py-16"><h1 className="font-serif text-2xl font-bold">Pedido não encontrado</h1><Button asChild><Link to="/">Voltar ao site</Link></Button></div>
        ) : (
          <div className="space-y-6">
            <p className="text-xs uppercase tracking-[0.2em] text-accent font-medium">Acompanhamento do pedido</p>
            <h1 className="font-serif text-3xl md:text-4xl font-bold">Pedido nº {data.order_number}</h1>
            <p className="text-muted-foreground">{data.product_name} em homenagem a <strong className="text-foreground">{data.honoree_name}</strong><br />Entrega em {formatDate(data.delivery_date)} às {data.delivery_time}</p>
            <p className="inline-block px-4 py-2 rounded-full bg-primary text-primary-foreground font-semibold tracking-wide">{data.status}</p>
            {data.delivered_at && (
              <section className="border-y border-border py-4 space-y-2">
                <h2 className="font-serif text-2xl font-semibold">Entrega realizada</h2>
                <p className="break-words">Recebido por: <strong>{data.delivered_to || "Não informado"}</strong></p>
                <p className="text-muted-foreground">Data e horário da entrega: <strong className="text-foreground">{formatDeliveryTime(data.delivered_at)}</strong></p>
              </section>
            )}
            {data.ready_photo_url ? (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold">Sua coroa está pronta</h2>
                <img src={data.ready_photo_url} alt={`Coroa pronta do pedido ${data.order_number}`} className="w-full rounded-xl shadow-card-hover" />
                <Button variant="outline" className="gap-2" asChild><a href={data.ready_photo_url} target="_blank" rel="noopener noreferrer" download><Download className="w-4 h-4" />Abrir foto em tamanho real</a></Button>
              </div>
            ) : <p className="text-muted-foreground">A foto da coroa pronta aparecerá aqui assim que ela for finalizada.</p>}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};
export default Acompanhar;
