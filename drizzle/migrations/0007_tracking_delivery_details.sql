CREATE OR REPLACE FUNCTION public.get_order_delivery_tracking(_token uuid)
RETURNS TABLE (order_number bigint, product_name text, honoree_name text, delivery_date date, delivery_time text, status text, ready_photo_url text, delivered_to text, delivered_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT o.order_number, o.product_name, o.honoree_name, o.delivery_date, o.delivery_time, o.status, o.ready_photo_url, o.delivered_to, o.delivered_at
  FROM public.orders o WHERE o.client_token = _token
$$;
REVOKE EXECUTE ON FUNCTION public.get_order_delivery_tracking(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.get_order_delivery_tracking(uuid) TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.get_order_tracking(uuid) IS 'DEPRECATED: replaced by get_order_delivery_tracking; retained for deployed clients.';