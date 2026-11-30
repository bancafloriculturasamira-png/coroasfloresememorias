DROP POLICY "Read products" ON public.products;
CREATE POLICY "Anon reads available products" ON public.products FOR SELECT TO anon USING (available);
CREATE POLICY "Users read products" ON public.products FOR SELECT TO authenticated USING (available OR (select public.has_role((select auth.uid()), 'admin')));