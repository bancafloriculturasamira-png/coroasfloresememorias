import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { Bell, Camera, Copy, ExternalLink, Loader2, LogOut, MessageCircle, Pencil, Plus, Printer, Search, Trash2, Truck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import OrderSheet from "@/components/OrderSheet";
import OrderEditor from "@/components/OrderEditor";
import DeleteOrderButton from "@/components/DeleteOrderButton";
import CompletedOrdersTab from "@/components/CompletedOrdersTab";
import FinancialTab from "@/components/FinancialTab";
import { readyOrders } from "@/lib/readyOrders";
import { coroaImage } from "@/lib/coroaImages";
import { fetchProducts, formatDate, formatPrice, ORDER_STATUSES, waLink, type Order, type Product } from "@/lib/shop";

async function uploadImage(file: File, folder: string) {
  const path = `${folder}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
  const { error } = await supabase.storage.from("coroas").upload(path, file, { contentType: file.type });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from("coroas").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (e2) throw e2;
  return data.signedUrl;
}

/* ---------- Login ---------- */
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("E-mail ou senha incorretos (ou e-mail ainda não confirmado).");
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setMsg(error ? error.message : "Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.");
    }
    setLoading(false);
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-card p-8 rounded-xl shadow-card space-y-4">
        <h1 className="font-serif text-2xl font-bold text-center">Painel administrativo</h1>
        <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5" /></div>
        <div><Label htmlFor="password">Senha</Label><Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5" /></div>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" className="w-full" disabled={loading}>{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === "in" ? "Entrar" : "Criar conta"}</Button>
        <button type="button" className="text-sm text-muted-foreground w-full hover:text-foreground" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Primeiro acesso? Criar conta" : "Já tenho conta"}
        </button>
        <Link to="/" className="block text-center text-xs text-muted-foreground">Voltar ao site</Link>
      </form>
    </div>
  );
};

/* ---------- Pedidos ---------- */
const useOrders = () => useQuery({
  queryKey: ["orders"],
  queryFn: async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) throw error;
    return data;
  },
  refetchInterval: 10000,
});

const statusColor = (s: string) => s === "PEDIDO RECEBIDO" ? "bg-accent text-accent-foreground" : s === "CANCELADO" ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground";

const orderImage = (o: Order, products: Product[] = []) => {
  const p = products.find((x) => x.id === o.product_id);
  return o.product_image || (p ? coroaImage(p) : "/placeholder.svg");
};

const OrdersTab = ({ products }: { products: Product[] }) => {
  const qc = useQueryClient();
  const { data: orders = [], isLoading } = useOrders();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const status = params.get("status") ?? "todos";
  const [open, setOpen] = useState<Order | null>(null);
  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Order> }) => {
      const { error } = await supabase.from("orders").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
  const filtered = orders.filter((o) =>
    (status === "todos" || o.status === status) &&
    (!q || `${o.order_number} ${o.honoree_name} ${o.responsible_name} ${o.phone}`.toLowerCase().includes(q.toLowerCase())));
  const setP = (k: string, v: string) => setParams((p) => { const n = new URLSearchParams(p); v ? n.set(k, v) : n.delete(k); return n; });

  const openOrder = (o: Order) => { setOpen(o); if (!o.seen) update.mutate({ id: o.id, patch: { seen: true } }); };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input placeholder="Buscar por nº, homenageado, responsável ou telefone" value={q} onChange={(e) => setP("q", e.target.value)} className="pl-9" /></div>
        <Select value={status} onValueChange={(v) => setP("status", v === "todos" ? "" : v)}>
          <SelectTrigger className="sm:w-56"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="todos">Todos os status</SelectItem>{ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      {isLoading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : filtered.length === 0 ? <p className="text-center text-muted-foreground py-10">Nenhum pedido encontrado.</p> : (
        <div className="grid gap-3">
          {filtered.map((o) => (
            <button key={o.id} onClick={() => openOrder(o)} className={`text-left bg-card border rounded-lg p-4 flex gap-4 items-center hover:shadow-card transition ${o.seen ? "border-border" : "border-accent ring-2 ring-accent/40"}`}>
              <img src={orderImage(o, products)} alt="" className="w-14 h-16 object-cover rounded" />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <strong>Nº {o.order_number}</strong>
                  {!o.seen && <Badge className="bg-accent text-accent-foreground">NOVO</Badge>}
                  <span className={`text-xs px-2 py-0.5 rounded ${statusColor(o.status)}`}>{o.status}</span>
                </div>
                <p className="text-sm truncate">{o.product_name} — {o.honoree_name}</p>
                <p className="text-xs text-muted-foreground">Entrega {formatDate(o.delivery_date)} às {o.delivery_time} · {o.delivery_place}</p>
              </div>
            </button>
          ))}
        </div>
      )}
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Ficha do pedido</DialogTitle></DialogHeader>
          {open && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2"><OrderEditor key={open.id} order={open} onSaved={setOpen} /><DeleteOrderButton order={open} onDeleted={() => setOpen(null)} /></div>
              <OrderSheet order={open} image={orderImage(open, products)} />
              {open.ready_photo_url && <div><p className="text-sm font-semibold mb-2">Coroa pronta</p><img src={open.ready_photo_url} alt="Coroa pronta" className="max-h-64 rounded" /></div>}
              <div className="flex flex-wrap gap-3 items-center">
                <Select value={open.status} onValueChange={(v) => { update.mutate({ id: open.id, patch: { status: v } }); setOpen({ ...open, status: v }); }}>
                  <SelectTrigger className="w-60"><SelectValue /></SelectTrigger>
                  <SelectContent>{ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
                <Button variant="outline" className="gap-2" onClick={() => window.print()}><Printer className="w-4 h-4" />Imprimir</Button>
                <Button variant="outline" className="gap-2" asChild>
                  <a href={waLink(open.phone, `Olá, ${open.responsible_name}! Recebemos seu pedido nº ${open.order_number} (${open.product_name}). Status: ${open.status}.\nAcompanhe e veja a foto da coroa pronta: ${window.location.origin}/acompanhar/${open.client_token} — Flores & Memórias`)} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4" />Confirmar ao cliente</a>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* ---------- Catálogo ---------- */
const emptyP = { name: "", description: "", size: "", price: "", promo_price: "", available: true, sort_order: "0" };
const CatalogTab = ({ products }: { products: Product[] }) => {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [edit, setEdit] = useState<Product | "new" | null>(null);
  const [f, setF] = useState(emptyP);
  const [file, setFile] = useState<File | null>(null);
  useEffect(() => {
    if (edit && edit !== "new") setF({ name: edit.name, description: edit.description, size: edit.size, price: String(edit.price), promo_price: edit.promo_price ? String(edit.promo_price) : "", available: edit.available, sort_order: String(edit.sort_order) });
    else setF({ ...emptyP, sort_order: String(products.length + 1) });
    setFile(null);
  }, [edit, products.length]);
  const save = useMutation({
    mutationFn: async () => {
      const price = Number(f.price.replace(",", "."));
      if (!f.name.trim() || !(price > 0)) throw new Error("Informe nome e preço válido.");
      const promo = f.promo_price.trim() ? Number(f.promo_price.replace(",", ".")) : null;
      if (promo !== null && !(promo > 0 && promo < price)) throw new Error("A promoção deve ser menor que o preço.");
      const row: Partial<Product> = { name: f.name.trim(), description: f.description.trim(), size: f.size.trim(), price, promo_price: promo, available: f.available, sort_order: Number(f.sort_order) || 0 };
      if (file) row.image_url = await uploadImage(file, "produtos");
      const res = edit === "new" ? await supabase.from("products").insert(row as Product) : await supabase.from("products").update(row).eq("id", (edit as Product).id);
      if (res.error) throw res.error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); setEdit(null); toast({ title: "Coroa salva" }); },
    onError: (e: Error) => toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" }),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("products").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
  return (
    <div className="space-y-4">
      <Button className="gap-2" onClick={() => setEdit("new")}><Plus className="w-4 h-4" />Nova coroa</Button>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p.id} className="bg-card border border-border rounded-lg overflow-hidden flex">
            <img src={coroaImage(p)} alt={p.name} className="w-24 object-cover" />
            <div className="p-3 flex-1 min-w-0 space-y-1">
              <p className="font-semibold truncate">{p.name}</p>
              <p className="text-sm text-primary font-bold">{p.promo_price ? <><span className="line-through text-muted-foreground font-normal mr-1">{formatPrice(p.price)}</span>{formatPrice(p.promo_price)}</> : formatPrice(p.price)}</p>
              <p className="text-xs text-muted-foreground">{p.available ? "Disponível" : "Indisponível"}{p.size ? ` · ${p.size}` : ""}</p>
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" onClick={() => setEdit(p)}><Pencil className="w-3 h-3" /></Button>
                <Button size="sm" variant="outline" onClick={() => confirm(`Excluir ${p.name}?`) && del.mutate(p.id)}><Trash2 className="w-3 h-3" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{edit === "new" ? "Nova coroa" : "Editar coroa"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nome</Label><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><Label>Descrição</Label><Textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div><Label>Tamanho</Label><Input value={f.size} placeholder="Ex.: 1,20 m" onChange={(e) => setF({ ...f, size: e.target.value })} /></div>
              <div><Label>Preço (R$)</Label><Input inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></div>
              <div><Label>Promoção (R$)</Label><Input inputMode="decimal" placeholder="Opcional" value={f.promo_price} onChange={(e) => setF({ ...f, promo_price: e.target.value })} /></div>
              <div><Label>Ordem</Label><Input type="number" value={f.sort_order} onChange={(e) => setF({ ...f, sort_order: e.target.value })} /></div>
            </div>
            <div><Label>Fotografia</Label><Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
            <label className="flex items-center gap-3"><Switch checked={f.available} onCheckedChange={(v) => setF({ ...f, available: v })} />Disponível</label>
            <Button className="w-full" onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* ---------- Coroa Pronta ---------- */
const pad = (n: number) => String(n).padStart(2, "0");

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

const ReadyTab = () => {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: orders = [] } = useOrders();
  const { data: products = [] } = useQuery({ queryKey: ["products", "admin"], queryFn: async () => (await supabase.from("products").select("*")).data ?? [] });
  const [num, setNum] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => { setFile(null); if (fileInput.current) fileInput.current.value = ""; }, [num]);
  const order = orders.find((o) => String(o.order_number) === num.trim());
  const [deliveredTo, setDeliveredTo] = useState("");
  const [deliveredAt, setDeliveredAt] = useState("");
  useEffect(() => {
    setDeliveredTo(order?.delivered_to ?? "");
    setDeliveredAt(order?.delivered_at ? toLocalInput(order.delivered_at) : "");
  }, [order?.id, order?.delivered_to, order?.delivered_at]);
  const trackingLink = order ? `${window.location.origin}/acompanhar/${order.client_token}` : "";
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingLink);
      toast({ title: "Link copiado" });
    } catch {
      toast({ title: "Não foi possível copiar", description: "Selecione e copie o link abaixo.", variant: "destructive" });
    }
  };
  const save = useMutation({
    mutationFn: async () => {
      if (!order || !file) throw new Error("Selecione o pedido e a foto.");
      const url = await uploadImage(file, `prontas/${order.order_number}`);
      const { error } = await supabase.from("orders").update({ ready_photo_url: url, status: "PRONTO PARA ENTREGA" }).eq("id", order.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["orders"] }); setFile(null); if (fileInput.current) fileInput.current.value = ""; toast({ title: "Foto publicada no link do cliente" }); },
    onError: (e: Error) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });
  const saveDelivery = useMutation({
    mutationFn: async () => {
      if (!order) throw new Error("Selecione o pedido.");
      if (!deliveredTo.trim()) throw new Error("Informe quem recebeu a coroa.");
      if (!deliveredAt) throw new Error("Informe a data e o horário da entrega.");
      const { error } = await supabase.from("orders")
        .update({ delivered_to: deliveredTo.trim(), delivered_at: new Date(deliveredAt).toISOString(), status: "ENTREGUE" })
        .eq("id", order.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["orders"] }); toast({ title: "Entrega registrada" }); },
    onError: (e: Error) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });
  return (
    <div className="max-w-xl space-y-4">
      <h2 className="font-serif text-2xl font-semibold">Foto da coroa pronta</h2>
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Prontos para entrega</h3>
        {readyOrders(orders).length === 0 ? <p className="text-sm text-muted-foreground">Nenhum pedido pronto para entrega.</p> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {readyOrders(orders).map((item) => (
              <Button key={item.id} variant={num.trim() === String(item.order_number) ? "default" : "outline"}
                className="h-auto min-h-16 justify-start gap-3 p-3 text-left whitespace-normal"
                aria-label={`Abrir pedido nº ${item.order_number}`} aria-pressed={num.trim() === String(item.order_number)}
                title={`Abrir pedido nº ${item.order_number}`} onClick={() => setNum(String(item.order_number))}>
                <Camera className="w-5 h-5 shrink-0" />
                <span className="min-w-0"><strong className="block">Nº {item.order_number}</strong><span className="block text-xs break-words">{item.product_name} · {item.honoree_name}</span></span>
              </Button>
            ))}
          </div>
        )}
      </div>
      <div><Label htmlFor="num">1. Número do pedido</Label><Input id="num" inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value)} placeholder="Ex.: 1001" className="mt-1.5" /></div>
      {num && !order && <p className="text-sm text-muted-foreground">Pedido não encontrado.</p>}
      {order && (
        <div className="bg-card border border-border rounded-lg p-4 space-y-4">
          <p><strong>Nº {order.order_number}</strong> — {order.product_name} · {order.honoree_name}<br /><span className="text-sm text-muted-foreground">{order.responsible_name} · {order.phone} · {order.status}</span></p>
          <DeleteOrderButton order={order} onDeleted={() => setNum("")} />
          <div className="grid grid-cols-2 gap-3">
            <div><p className="text-sm font-semibold mb-1.5">Modelo solicitado</p><img src={orderImage(order, products as Product[])} alt={order.product_name} className="w-full aspect-[3/4] object-cover rounded" /></div>
            <div><p className="text-sm font-semibold mb-1.5">{preview ? "Foto selecionada" : "Coroa pronta"}</p>{preview || order.ready_photo_url ? <img src={preview || order.ready_photo_url || ""} alt="Coroa pronta" className="w-full aspect-[3/4] object-contain rounded bg-secondary" /> : <div className="w-full aspect-[3/4] rounded border border-dashed border-border flex items-center justify-center text-xs text-muted-foreground text-center p-2">Ainda sem foto</div>}</div>
          </div>
          <div><Label htmlFor="ready-photo">2. Foto da coroa pronta</Label><Input id="ready-photo" ref={fileInput} type="file" accept="image/*" disabled={save.isPending} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1.5" /></div>
          <Button className="gap-2 w-full" onClick={() => save.mutate()} disabled={!file || save.isPending}>
            {save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Camera className="w-4 h-4" />Publicar foto no link do cliente</>}
          </Button>
          {order.ready_photo_url && (
            <div className="space-y-3 border-t border-border pt-4">
              <Label htmlFor="client-photo-link">Link da foto para o cliente</Label>
              <Input id="client-photo-link" value={trackingLink} readOnly onFocus={(e) => e.target.select()} />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={copyLink}><Copy />Copiar link</Button>
                <Button variant="outline" asChild><a href={trackingLink} target="_blank" rel="noopener noreferrer"><ExternalLink />Ver como cliente</a></Button>
              </div>
            <Button variant="accent" className="gap-2 w-full" asChild>
              <a href={waLink(order.phone, `Olá, ${order.responsible_name}! A coroa do pedido nº ${order.order_number} (${order.product_name}) em homenagem a ${order.honoree_name} está pronta para entrega.\n\nVeja a foto: ${window.location.origin}/acompanhar/${order.client_token}\n\nFlores & Memórias`)} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-4 h-4" />4. Enviar foto ao cliente pelo WhatsApp</a>
            </Button>
            </div>
          )}
          <div className="border-t border-border pt-4 space-y-3">
            <p className="text-sm font-semibold flex items-center gap-2"><Truck className="w-4 h-4" />Entrega</p>
            {order.delivered_at ? (
              <div className="bg-secondary rounded-lg p-3 text-sm">
                <p><strong>Entregue a {order.delivered_to || "não informado"}</strong></p>
                <p className="text-muted-foreground">Horário da entrega: {formatDateTime(order.delivered_at)}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Ainda não registrada.</p>
            )}
            <div><Label htmlFor="delivered-to">Quem recebeu</Label><Input id="delivered-to" value={deliveredTo} onChange={(e) => setDeliveredTo(e.target.value)} placeholder="Ex.: João da Silva, funcionário do cemitério" className="mt-1.5" /></div>
            <div><Label htmlFor="delivered-at">Data e horário da entrega</Label><Input id="delivered-at" type="datetime-local" value={deliveredAt} onChange={(e) => setDeliveredAt(e.target.value)} className="mt-1.5" /></div>
            <Button variant="accent" className="gap-2 w-full" onClick={() => saveDelivery.mutate()} disabled={saveDelivery.isPending}>
              {saveDelivery.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Truck className="w-4 h-4" />{order.delivered_at ? "Atualizar entrega" : "Registrar entrega"}</>}
            </Button>
            {order.delivered_at && (
              <Button variant="outline" className="gap-2 w-full" asChild>
                <a href={waLink(order.phone, `Olá, ${order.responsible_name}! Sua coroa do pedido nº ${order.order_number} foi entregue a ${order.delivered_to || "responsável no local"} em ${formatDateTime(order.delivered_at)}.\n\nFlores & Memórias`)} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4" />Avisar cliente pelo WhatsApp</a>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- Página ---------- */
const Admin = () => {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    return () => data.subscription.unsubscribe();
  }, []);
  const uid = session?.user.id;
  const { data: isAdmin, isLoading } = useQuery({
    queryKey: ["is-admin", uid], enabled: !!uid,
    queryFn: async () => { const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid!).eq("role", "admin"); return (data?.length ?? 0) > 0; },
  });
  const { data: products = [] } = useQuery({ queryKey: ["products", "admin"], queryFn: () => fetchProducts(true), enabled: !!isAdmin });
  const { data: orders = [] } = useOrders();
  const unseen = useMemo(() => (isAdmin ? orders.filter((o) => !o.seen).length : 0), [orders, isAdmin]);
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "pedidos";

  useEffect(() => { document.title = unseen ? `(${unseen}) Novos pedidos` : "Painel — Flores & Memórias"; }, [unseen]);

  if (session === undefined || (uid && isLoading)) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (!session) return <Login />;
  if (!isAdmin) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
      <p>Esta conta não tem acesso ao painel.</p>
      <Button variant="outline" onClick={() => supabase.auth.signOut()}>Sair</Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary/50">
      <header className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="font-serif text-xl font-bold">Flores & Memórias · Painel</Link>
          <div className="flex items-center gap-3">
            {unseen > 0 && <span className="flex items-center gap-1 text-sm bg-accent text-accent-foreground px-3 py-1 rounded-full"><Bell className="w-4 h-4" />{unseen} novo(s)</span>}
            <Button size="sm" variant="hero" onClick={() => supabase.auth.signOut()}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6">
        <Tabs value={tab} onValueChange={(v) => setParams({ tab: v })}>
          <TabsList className="mb-6 flex-wrap h-auto">
            <TabsTrigger value="pedidos">Pedidos{unseen ? ` (${unseen})` : ""}</TabsTrigger>
            <TabsTrigger value="pronta">COROA PRONTA</TabsTrigger>
            <TabsTrigger value="finalizados">PEDIDOS FINALIZADOS</TabsTrigger>
            <TabsTrigger value="catalogo">Catálogo</TabsTrigger>
            <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
          </TabsList>
          <TabsContent value="pedidos"><OrdersTab products={products} /></TabsContent>
          <TabsContent value="pronta"><ReadyTab /></TabsContent>
          <TabsContent value="finalizados"><CompletedOrdersTab products={products} /></TabsContent>
          <TabsContent value="catalogo"><CatalogTab products={products} /></TabsContent>
          <TabsContent value="financeiro"><FinancialTab /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
