import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, Loader2, MessageCircle, Printer } from "lucide-react";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderSheet from "@/components/OrderSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { absoluteImage, coroaImage } from "@/lib/coroaImages";
import { buildFicha, formatPrice, type Product, SHOP_WHATSAPP, waLink } from "@/lib/shop";

const schema = z.object({
  honoree_name: z.string().trim().min(1, "Informe o nome do homenageado").max(150),
  sender_name: z.string().trim().min(1, "Informe quem está enviando").max(300),
  delivery_place: z.string().trim().min(1, "Informe o local (velório, cemitério…)").max(200),
  address: z.string().trim().min(5, "Informe o endereço completo").max(400),
  ribbon_text: z.string().trim().min(1, "Informe o texto da faixa").max(300),
  delivery_date: z.string().min(1, "Informe a data"),
  delivery_time: z.string().trim().min(1, "Informe o horário").max(50),
  responsible_name: z.string().trim().min(1, "Informe o responsável").max(150),
  phone: z.string().trim().refine((v) => v.replace(/\D/g, "").length >= 10, "Telefone com DDD").pipe(z.string().max(30)),
  notes: z.string().trim().max(1000).optional(),
});
type Form = { honoree_name: string; sender_name: string; delivery_place: string; address: string; ribbon_text: string; delivery_date: string; delivery_time: string; responsible_name: string; phone: string; notes: string };
const empty: Form = { honoree_name: "", sender_name: "", delivery_place: "", address: "", ribbon_text: "", delivery_date: "", delivery_time: "", responsible_name: "", phone: "", notes: "" };

type Done = Form & { order_number: number; product_name: string; product_price: number | null; image: string; status: string; token?: string };

const fields: { key: keyof Form; label: string; type?: string; placeholder?: string; area?: boolean; full?: boolean }[] = [
  { key: "honoree_name", label: "Nome do homenageado *", placeholder: "Ex.: Maria da Silva" },
  { key: "sender_name", label: "Nome de quem está enviando *", placeholder: "Ex.: Família Souza" },
  { key: "delivery_place", label: "Local de entrega *", placeholder: "Ex.: Velório do Cemitério do Araçá" },
  { key: "address", label: "Endereço completo *", placeholder: "Rua, número, bairro, cidade", full: true },
  { key: "ribbon_text", label: "Texto da faixa de homenagem *", placeholder: "Ex.: Saudades eternas de seus filhos", area: true, full: true },
  { key: "delivery_date", label: "Data da entrega *", type: "date" },
  { key: "delivery_time", label: "Horário da entrega *", type: "time" },
  { key: "responsible_name", label: "Nome do responsável pelo pedido *" },
  { key: "phone", label: "Telefone / WhatsApp *", type: "tel", placeholder: "(11) 90000-0000" },
  { key: "notes", label: "Observações adicionais", area: true, full: true },
];

const Encomendar = () => {
  const { id = "" } = useParams();
  const storeKey = `order-${id}`;
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [done, setDone] = useState<Done | null>(() => {
    const s = sessionStorage.getItem(`${storeKey}-done`);
    return s ? JSON.parse(s) : null;
  });
  const token = useMemo(() => {
    let t = sessionStorage.getItem(`${storeKey}-token`);
    if (!t) { t = crypto.randomUUID(); sessionStorage.setItem(`${storeKey}-token`, t); }
    return t;
  }, [storeKey, done]);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: /^[0-9a-f-]{36}$/i.test(id),
  });

  useEffect(() => { window.scrollTo(0, 0); }, [done]);

  const mutation = useMutation({
    mutationFn: async (f: Form) => {
      const { data, error } = await supabase.rpc("create_order", {
        _client_token: token, _product_id: id, _honoree_name: f.honoree_name, _sender_name: f.sender_name,
        _delivery_place: f.delivery_place, _address: f.address, _ribbon_text: f.ribbon_text, _delivery_date: f.delivery_date,
        _delivery_time: f.delivery_time, _responsible_name: f.responsible_name, _phone: f.phone, _notes: f.notes || "",
      });
      if (error) throw error;
      return data[0];
    },
    onSuccess: (r) => {
      const d: Done = { ...form, order_number: r.order_number, product_name: r.product_name, product_price: r.product_price,
        image: coroaImage({ image_url: r.product_image, image_key: r.image_key }), status: "PEDIDO RECEBIDO", token };
      sessionStorage.setItem(`${storeKey}-done`, JSON.stringify(d));
      sessionStorage.removeItem(`${storeKey}-token`);
      setDone(d);
      supabase.functions.invoke("notify-order", { body: { order_number: r.order_number, client_token: token, ...(d.image.startsWith("/") ? { image_path: d.image } : {}) } }).catch(() => {});
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) {
      const fe = r.error.flatten().fieldErrors;
      setErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]])));
      return;
    }
    setErrors({});
    mutation.mutate(r.data as Form);
  };

  const newOrder = () => { sessionStorage.removeItem(`${storeKey}-done`); setForm(empty); setDone(null); };
  const image = product ? coroaImage(product) : "";
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="container mx-auto px-4 pt-40 md:pt-32 pb-20 max-w-5xl">
        <Link to="/#catalogo" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Voltar ao catálogo
        </Link>

        {done ? (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <CheckCircle2 className="w-14 h-14 text-primary mx-auto" />
              <h1 className="font-serif text-3xl md:text-4xl font-bold">Pedido recebido!</h1>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Obrigado. Seu pedido nº <strong>{done.order_number}</strong> foi registrado. Confira a ficha abaixo e envie também pelo WhatsApp para agilizar a confirmação.
              </p>
            </div>
            <OrderSheet order={done} image={done.image} />
            {done.token && (
              <p className="text-center text-sm text-muted-foreground">
                Acompanhe o pedido e veja a foto da coroa pronta em:{" "}
                <Link to={`/acompanhar/${done.token}`} className="text-primary font-semibold underline">página do seu pedido</Link>
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="gap-2" asChild>
                <a href={waLink(SHOP_WHATSAPP, buildFicha({ ...done, notes: done.notes || null, photo: absoluteImage(done.image) }) + (done.token ? `\n\nAcompanhar: ${window.location.origin}/acompanhar/${done.token}` : ""))} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="w-5 h-5" /> Enviar ficha pelo WhatsApp
                </a>
              </Button>
              <Button size="lg" variant="outline" className="gap-2" onClick={() => window.print()}><Printer className="w-5 h-5" /> Imprimir ficha</Button>
              <Button size="lg" variant="ghost" onClick={newOrder}>Fazer outro pedido</Button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : !product || !product.available ? (
          <div className="text-center py-24 space-y-4">
            <h1 className="font-serif text-2xl font-bold">Modelo não encontrado ou indisponível</h1>
            <Button asChild><Link to="/#catalogo">Ver catálogo</Link></Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8">
            <aside className="lg:sticky lg:top-32 self-start space-y-4">
              <img src={image} alt={product.name} className="w-full aspect-[4/5] object-cover rounded-xl shadow-card" />
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-accent font-medium">Modelo escolhido</p>
                <h1 className="font-serif text-3xl font-bold">{product.name}</h1>
                {product.size && <p className="text-sm text-muted-foreground">Tamanho: {product.size}</p>}
                <p className="text-2xl font-serif font-bold text-primary mt-1">{formatPrice((product as Product).promo_price ?? product.price)}</p>
                <p className="text-sm text-muted-foreground mt-2">{product.description}</p>
              </div>
            </aside>
            <form onSubmit={submit} noValidate className="bg-card border border-border rounded-xl p-6 md:p-8 shadow-card space-y-5">
              <h2 className="font-serif text-2xl font-bold">Dados da homenagem</h2>
              <div>
                <Label>Modelo da coroa</Label>
                <Input value={product.name} readOnly className="mt-1.5 bg-secondary" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {fields.map((f) => {
                  const common = {
                    id: f.key, value: form[f.key] ?? "", placeholder: f.placeholder,
                    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [f.key]: e.target.value }),
                    "aria-invalid": !!errors[f.key], className: "mt-1.5",
                  };
                  return (
                    <div key={f.key} className={f.full ? "sm:col-span-2" : ""}>
                      <Label htmlFor={f.key}>{f.label}</Label>
                      {f.area ? <Textarea rows={3} {...common} /> : <Input type={f.type ?? "text"} min={f.type === "date" ? today : undefined} {...common} />}
                      {errors[f.key] && <p className="text-sm text-destructive mt-1">{errors[f.key]}</p>}
                    </div>
                  );
                })}
              </div>
              {mutation.isError && <p className="text-sm text-destructive">Não foi possível finalizar. Verifique os dados e tente novamente.</p>}
              <Button type="submit" size="lg" variant="accent" className="w-full text-lg py-6 font-bold tracking-wide" disabled={mutation.isPending}>
                {mutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "FINALIZAR PEDIDO"}
              </Button>
              <p className="text-xs text-center text-muted-foreground">Atendimento 24 horas — você pode encomendar a qualquer hora, inclusive de madrugada.</p>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Encomendar;
