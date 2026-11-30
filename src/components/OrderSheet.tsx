import { formatDate, formatPrice, type Order } from "@/lib/shop";

type Props = { order: Partial<Order> & Pick<Order, "order_number" | "product_name" | "honoree_name" | "sender_name" | "delivery_place" | "address" | "ribbon_text" | "delivery_date" | "delivery_time" | "responsible_name" | "phone" | "status">; image: string };

const Row = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="grid grid-cols-[150px_1fr] gap-3 py-2 border-b border-border/60 text-sm print:text-xs">
    <dt className="font-semibold text-muted-foreground">{label}</dt>
    <dd className="text-foreground whitespace-pre-wrap break-words">{value || "-"}</dd>
  </div>
);

const OrderSheet = ({ order, image }: Props) => (
  <div className="order-sheet bg-card border border-border rounded-xl p-6 md:p-8">
    <div className="text-center mb-6">
      <p className="text-xs uppercase tracking-[0.2em] text-accent font-medium">Flores & Memórias</p>
      <h2 className="font-serif text-2xl font-bold mt-1">Nova encomenda de coroa de flores</h2>
      <p className="mt-2 text-lg">Pedido nº <strong className="text-primary">{order.order_number}</strong></p>
    </div>
    <div className="grid md:grid-cols-[200px_1fr] gap-6">
      <img src={image} alt={order.product_name} className="w-full max-w-[200px] mx-auto aspect-[4/5] object-cover rounded-lg" />
      <dl>
        <Row label="Modelo escolhido" value={`${order.product_name}${order.product_price ? ` — ${formatPrice(order.product_price)}` : ""}`} />
        <Row label="Nome do homenageado" value={order.honoree_name} />
        <Row label="Nome de quem envia" value={order.sender_name} />
        <Row label="Local de entrega" value={order.delivery_place} />
        <Row label="Endereço" value={order.address} />
        <Row label="Texto da faixa" value={order.ribbon_text} />
        <Row label="Data da entrega" value={formatDate(order.delivery_date)} />
        <Row label="Horário" value={order.delivery_time} />
        <Row label="Responsável" value={order.responsible_name} />
        <Row label="Telefone" value={order.phone} />
        <Row label="Observações" value={order.notes} />
      </dl>
    </div>
    <p className="mt-6 text-center font-semibold tracking-wide">Status: <span className="text-primary">{order.status}</span></p>
  </div>
);

export default OrderSheet;
