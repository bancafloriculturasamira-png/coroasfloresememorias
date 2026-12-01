import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Order } from "@/lib/shop";

export default function OrderEditor({ order, onSaved }: { order: Order; onSaved: (order: Order) => void }) {
  const [editing, setEditing] = useState(false);
  const [fields, setFields] = useState({ honoree_name: order.honoree_name, ribbon_text: order.ribbon_text,
    delivery_place: order.delivery_place, address: order.address, delivery_date: order.delivery_date, delivery_time: order.delivery_time });
  const qc = useQueryClient();
  const { toast } = useToast();
  const save = useMutation({
    mutationFn: async () => {
      const patch = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
      if (Object.values(patch).some((value) => !value)) throw new Error("Preencha todos os dados do pedido.");
      const { data, error } = await supabase.from("orders").update(patch).eq("id", order.id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (saved) => {
      onSaved(saved);
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["tracking", order.client_token] });
      setEditing(false);
      toast({ title: "Pedido atualizado" });
    },
    onError: (error: Error) => toast({ title: "Não foi possível salvar", description: error.message, variant: "destructive" }),
  });
  const begin = () => {
    setFields({ honoree_name: order.honoree_name, ribbon_text: order.ribbon_text, delivery_place: order.delivery_place,
      address: order.address, delivery_date: order.delivery_date, delivery_time: order.delivery_time });
    setEditing(true);
  };
  if (!editing) return <Button variant="outline" className="gap-2 print:hidden" onClick={begin}><Pencil className="w-4 h-4" />Editar pedido</Button>;
  return (
    <form className="space-y-4 border-y border-border py-4 print:hidden" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
      <h3 className="font-semibold">Editar dados do pedido</h3>
      <fieldset disabled={save.isPending} className="space-y-3">
        <div><Label htmlFor="edit-honoree">Nome do falecido</Label><Input id="edit-honoree" required value={fields.honoree_name} onChange={(e) => setFields({ ...fields, honoree_name: e.target.value })} /></div>
        <div><Label htmlFor="edit-ribbon">Dizeres da faixa</Label><Textarea id="edit-ribbon" required value={fields.ribbon_text} onChange={(e) => setFields({ ...fields, ribbon_text: e.target.value })} /></div>
        <div><Label htmlFor="edit-place">Local de entrega</Label><Input id="edit-place" required value={fields.delivery_place} onChange={(e) => setFields({ ...fields, delivery_place: e.target.value })} /></div>
        <div><Label htmlFor="edit-address">Endereço de entrega</Label><Input id="edit-address" required value={fields.address} onChange={(e) => setFields({ ...fields, address: e.target.value })} /></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label htmlFor="edit-date">Data da entrega</Label><Input id="edit-date" type="date" required value={fields.delivery_date} onChange={(e) => setFields({ ...fields, delivery_date: e.target.value })} /></div>
          <div><Label htmlFor="edit-time">Horário da entrega</Label><Input id="edit-time" required value={fields.delivery_time} onChange={(e) => setFields({ ...fields, delivery_time: e.target.value })} /></div>
        </div>
        <div className="flex flex-wrap gap-2"><Button type="submit" className="gap-2">{save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}Salvar alterações</Button><Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancelar</Button></div>
      </fieldset>
    </form>
  );
}