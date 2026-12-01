CREATE OR REPLACE FUNCTION public.get_order_tracking(_token uuid)
RETURNS TABLE (order_number bigint, product_name text, honoree_name text, delivery_date date, delivery_time text, status text, ready_photo_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT order_number, product_name, honoree_name, delivery_date, delivery_time, status, ready_photo_url
  FROM public.orders WHERE client_token = _token
$$;
REVOKE EXECUTE ON FUNCTION public.get_order_tracking(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.get_order_tracking(uuid) TO anon, authenticated, service_role;