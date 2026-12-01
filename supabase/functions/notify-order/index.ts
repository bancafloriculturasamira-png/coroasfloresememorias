import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { z } from 'npm:zod@3'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const SITE = 'https://samiraflores.com.br'
const Body = z.object({
  order_number: z.number().int().positive(),
  client_token: z.string().uuid(),
  image_path: z.string().max(300).regex(/^\/(assets|__l5e)\/[\w./-]+$/).optional(),
})
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
const brl = (v: number | null) => v == null ? '' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const br = (d: string) => d.split('-').reverse().join('/')

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
    const { order_number, client_token, image_path } = parsed.data
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: o, error } = await db.from('orders').select('*').eq('order_number', order_number).eq('client_token', client_token).maybeSingle()
    if (error) throw error
    if (!o) return json({ error: 'not found' }, 404)
    // only notify for freshly created orders
    if (Date.now() - new Date(o.created_at).getTime() > 15 * 60 * 1000) return json({ skipped: true })
    const photo = o.product_image || (image_path ? `${SITE}${image_path}` : undefined)
    const result = await sendTemplateEmail('new-order', 'bancafloriculturasamira@gmail.com', {
      idempotencyKey: `new-order-${o.id}`,
      replyTo: undefined,
      templateData: {
        orderNumber: o.order_number, productName: o.product_name, productPrice: brl(o.product_price), photo,
        honoree: o.honoree_name, sender: o.sender_name, place: o.delivery_place, address: o.address, ribbon: o.ribbon_text,
        date: br(o.delivery_date), time: o.delivery_time, responsible: o.responsible_name, phone: o.phone, notes: o.notes ?? '-',
        status: o.status, trackingUrl: `${SITE}/acompanhar/${o.client_token}`,
      },
    })
    return json(result)
  } catch (e) {
    console.error('notify-order failed', e)
    return json({ error: String((e as Error).message ?? e) }, 500)
  }
})
