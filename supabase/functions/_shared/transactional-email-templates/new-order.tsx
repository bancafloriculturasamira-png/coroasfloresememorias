/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  orderNumber?: number; productName?: string; productPrice?: string; photo?: string
  honoree?: string; sender?: string; place?: string; address?: string; ribbon?: string
  date?: string; time?: string; responsible?: string; phone?: string; notes?: string
  status?: string; trackingUrl?: string
}

const Row = ({ label, value }: { label: string; value?: string }) => (
  <Text style={row}><strong style={lbl}>{label}:</strong> {value || '-'}</Text>
)

const NewOrder = (p: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Novo pedido nº {String(p.orderNumber ?? '')} — {p.productName ?? 'Coroa de flores'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>FLORES & MEMÓRIAS</Text>
        <Heading style={h1}>NOVA ENCOMENDA DE COROA DE FLORES</Heading>
        <Text style={num}>Número do pedido: <strong>{p.orderNumber ?? '-'}</strong></Text>
        {p.photo && <Img src={p.photo} alt={p.productName} width="240" style={img} />}
        <Section style={box}>
          <Row label="Modelo escolhido" value={p.productPrice ? `${p.productName} — ${p.productPrice}` : p.productName} />
          <Row label="Nome do homenageado" value={p.honoree} />
          <Row label="Nome de quem envia" value={p.sender} />
          <Row label="Local de entrega" value={p.place} />
          <Row label="Endereço" value={p.address} />
          <Row label="Texto da faixa" value={p.ribbon} />
          <Row label="Data da entrega" value={p.date} />
          <Row label="Horário" value={p.time} />
          <Row label="Responsável" value={p.responsible} />
          <Row label="Telefone do responsável" value={p.phone} />
          <Row label="Observações" value={p.notes} />
        </Section>
        <Text style={status}>Status: {p.status ?? 'PEDIDO RECEBIDO'}.</Text>
        <Hr style={{ borderColor: '#e5dfd3' }} />
        <Button href="https://samiraflores.com.br/admin" style={button}>Abrir no painel</Button>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: NewOrder,
  subject: (d: Record<string, any>) => `Novo pedido nº ${d.orderNumber ?? ''} — ${d.productName ?? 'Coroa de flores'}`,
  displayName: 'Nova encomenda (floricultura)',
  to: 'bancafloriculturasamira@gmail.com',
  previewData: { orderNumber: 1001, productName: 'Coroa Imperial', productPrice: 'R$ 350,00', honoree: 'Maria da Silva', sender: 'Família Souza', place: 'Velório do Araçá', address: 'Av. Dr. Arnaldo, 666 - São Paulo', ribbon: 'Saudades eternas de seus filhos', date: '10/12/2026', time: '10:00', responsible: 'João Souza', phone: '(11) 90000-0000', notes: '-', status: 'PEDIDO RECEBIDO' },
} satisfies TemplateEntry

const green = 'hsl(152, 40%, 20%)'
const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '600px' }
const brand = { color: 'hsl(40, 52%, 45%)', fontSize: '12px', letterSpacing: '3px', textAlign: 'center' as const, margin: '0' }
const h1 = { color: green, fontFamily: 'Georgia, serif', fontSize: '22px', textAlign: 'center' as const, margin: '8px 0' }
const num = { fontSize: '18px', textAlign: 'center' as const, color: '#1f2a24' }
const img = { margin: '12px auto', borderRadius: '8px', display: 'block' }
const box = { border: '1px solid #e5dfd3', borderRadius: '10px', padding: '8px 16px' }
const row = { fontSize: '14px', color: '#1f2a24', margin: '6px 0', lineHeight: '20px' }
const lbl = { color: '#5b6b62' }
const status = { fontSize: '16px', fontWeight: 'bold' as const, color: green, textAlign: 'center' as const }
const button = { backgroundColor: green, color: '#ffffff', borderRadius: '12px', padding: '12px 20px', fontSize: '14px', display: 'block', textAlign: 'center' as const }
