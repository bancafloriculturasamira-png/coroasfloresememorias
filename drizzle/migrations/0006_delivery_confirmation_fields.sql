ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivered_to text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivered_at timestamptz;
COMMENT ON COLUMN public.orders.delivered_to IS 'Nome de quem recebeu a coroa no local da entrega';
COMMENT ON COLUMN public.orders.delivered_at IS 'Data e horario em que a coroa foi entregue';