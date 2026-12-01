DROP POLICY IF EXISTS "Anyone reads coroas" ON storage.objects;
CREATE POLICY "Admins read coroas" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'coroas' AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));