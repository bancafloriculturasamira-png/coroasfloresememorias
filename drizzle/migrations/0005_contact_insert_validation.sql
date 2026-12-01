DROP POLICY IF EXISTS "Anyone can insert contact submissions" ON public.contact_submissions;
CREATE POLICY "Anyone can insert valid contact submissions" ON public.contact_submissions
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(btrim(nome)) BETWEEN 1 AND 120
  AND char_length(btrim(telefone)) BETWEEN 8 AND 30
  AND char_length(btrim(local_entrega)) BETWEEN 1 AND 300
  AND (mensagem IS NULL OR char_length(mensagem) <= 2000)
);