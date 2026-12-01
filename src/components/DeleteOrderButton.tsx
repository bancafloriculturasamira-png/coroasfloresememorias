import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import type { Order } from "@/lib/shop";

export default function DeleteOrderButton({ order, onDeleted }: { order: Order; onDeleted?: () => void }) {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();
  const remove = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.from("orders").delete().eq("id", order.id).select("id").single();
      if (error) throw error;
      if (data?.id !== order.id) throw new Error("O pedido não foi excluído. Verifique seu acesso e tente novamente.");
    },
    onSuccess: () => {
      qc.setQueriesData<Order[]>({ queryKey: ["orders"] }, (orders) => orders?.filter((item) => item.id !== order.id));
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.removeQueries({ queryKey: ["tracking", order.client_token] });
      setOpen(false);
      onDeleted?.();
      toast({ title: "Pedido excluído" });
    },
    onError: (error: Error) => toast({ title: "Não foi possível excluir", description: error.message, variant: "destructive" }),
  });
  return <>
    <Button variant="destructive" className="gap-2 print:hidden" onClick={() => setOpen(true)}><Trash2 className="w-4 h-4" />Excluir pedido</Button>
    <AlertDialog open={open} onOpenChange={(value) => { if (!remove.isPending) setOpen(value); }}>
      <AlertDialogContent className="w-[calc(100%-2rem)]">
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir pedido nº {order.order_number}?</AlertDialogTitle>
          <AlertDialogDescription>{order.product_name} — {order.honoree_name}. A exclusão é permanente: o pedido será removido do painel e dos totais, e o link de acompanhamento deixará de funcionar.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" disabled={remove.isPending} onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate()} className="gap-2">{remove.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}Excluir definitivamente</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}