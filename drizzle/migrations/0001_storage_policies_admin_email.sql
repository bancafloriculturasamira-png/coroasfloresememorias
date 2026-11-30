CREATE POLICY "Anyone reads coroas" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'coroas');
CREATE POLICY "Admins upload coroas" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'coroas' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update coroas" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'coroas' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete coroas" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'coroas' AND (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.assign_admin_on_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF lower(NEW.email) = 'isabellyjennyffer@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE lower(email) = 'isabellyjennyffer@gmail.com' ON CONFLICT DO NOTHING;