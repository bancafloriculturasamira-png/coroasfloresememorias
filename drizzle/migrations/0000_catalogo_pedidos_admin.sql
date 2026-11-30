CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.assign_admin_on_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF lower(NEW.email) = 'floresememoriasfm@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created_admin AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.assign_admin_on_signup();

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  size text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  image_url text,
  image_key text,
  available boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_sort_idx ON public.products (sort_order);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read products" ON public.products FOR SELECT TO anon, authenticated
  USING (available OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins insert products" ON public.products FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update products" ON public.products FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete products" ON public.products FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE SEQUENCE public.order_number_seq START 1001;
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number bigint NOT NULL UNIQUE DEFAULT nextval('public.order_number_seq'),
  client_token uuid NOT NULL UNIQUE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_image text,
  product_price numeric(10,2),
  honoree_name text NOT NULL,
  sender_name text NOT NULL,
  delivery_place text NOT NULL,
  address text NOT NULL,
  ribbon_text text NOT NULL,
  delivery_date date NOT NULL,
  delivery_time text NOT NULL,
  responsible_name text NOT NULL,
  phone text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'PEDIDO RECEBIDO',
  ready_photo_url text,
  seen boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_product_id_idx ON public.orders (product_id);
CREATE INDEX orders_created_idx ON public.orders (created_at DESC);
GRANT SELECT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
GRANT USAGE ON SEQUENCE public.order_number_seq TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read orders" ON public.orders FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update orders" ON public.orders FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete orders" ON public.orders FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.create_order(
  _client_token uuid, _product_id uuid, _honoree_name text, _sender_name text,
  _delivery_place text, _address text, _ribbon_text text, _delivery_date date,
  _delivery_time text, _responsible_name text, _phone text, _notes text)
RETURNS TABLE (order_number bigint, created_at timestamptz, product_name text, product_image text, product_price numeric, image_key text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.products%ROWTYPE;
BEGIN
  IF EXISTS (SELECT 1 FROM public.orders o WHERE o.client_token = _client_token) THEN
    RETURN QUERY SELECT o.order_number, o.created_at, o.product_name, o.product_image, o.product_price, pr.image_key
      FROM public.orders o LEFT JOIN public.products pr ON pr.id = o.product_id WHERE o.client_token = _client_token;
    RETURN;
  END IF;
  SELECT * INTO p FROM public.products WHERE id = _product_id AND available;
  IF NOT FOUND THEN RAISE EXCEPTION 'Modelo indisponível'; END IF;
  IF length(trim(coalesce(_honoree_name,''))) = 0 OR length(trim(coalesce(_sender_name,''))) = 0
     OR length(trim(coalesce(_delivery_place,''))) = 0 OR length(trim(coalesce(_address,''))) = 0
     OR length(trim(coalesce(_ribbon_text,''))) = 0 OR length(trim(coalesce(_delivery_time,''))) = 0
     OR length(trim(coalesce(_responsible_name,''))) = 0 OR length(regexp_replace(coalesce(_phone,''), '\D', '', 'g')) < 10
     OR _delivery_date IS NULL THEN
    RAISE EXCEPTION 'Campos obrigatórios inválidos';
  END IF;
  IF length(_honoree_name) > 150 OR length(_sender_name) > 300 OR length(_delivery_place) > 200 OR length(_address) > 400
     OR length(_ribbon_text) > 300 OR length(_responsible_name) > 150 OR length(_phone) > 30 OR length(coalesce(_notes,'')) > 1000 THEN
    RAISE EXCEPTION 'Texto muito longo';
  END IF;
  RETURN QUERY INSERT INTO public.orders AS o (client_token, product_id, product_name, product_image, product_price,
    honoree_name, sender_name, delivery_place, address, ribbon_text, delivery_date, delivery_time, responsible_name, phone, notes)
  VALUES (_client_token, p.id, p.name, p.image_url, p.price, trim(_honoree_name), trim(_sender_name), trim(_delivery_place),
    trim(_address), trim(_ribbon_text), _delivery_date, trim(_delivery_time), trim(_responsible_name), trim(_phone), nullif(trim(coalesce(_notes,'')),''))
  RETURNING o.order_number, o.created_at, o.product_name, o.product_image, o.product_price, p.image_key;
END $$;
REVOKE EXECUTE ON FUNCTION public.create_order FROM public;
GRANT EXECUTE ON FUNCTION public.create_order TO anon, authenticated, service_role;

INSERT INTO public.products (name, description, price, image_key, sort_order) VALUES
('Coroa Imperial','Arranjo majestoso com rosas vermelhas, gerberas, girassóis, antúrios, lírios e folhagens nobres. Perfeito para homenagens especiais.',350,'imperial',1),
('Coroa Serenidade','Composição delicada com crisântemos brancos, rosas, lírios, antúrios e gérberas, transmitindo paz e tranquilidade.',350,'serenidade',2),
('Coroa Eterna Saudade','Composição de rosas, lírios e antúrios. Perfeito para homenagens.',600,'saudade',3),
('Coroa Celestial','Design sofisticado com orquídeas, para uma despedida elegante e memorável.',1635,'celestial',4),
('Coroa Gratidão','Coroa delicada com gerberas coloridas, crisântemos e folhagens verdes, transmitindo gratidão e carinho.',250,'gratidao',5),
('Coroa Eternidade','Composição marcante com rosas, gerberas, girassol e lírios brancos, simbolizando amor eterno e respeito.',900,'eternidade',6),
('Coroa Paz Eterna','Coroa de flores brancas, rosas e crisântemos — representando pureza e serenidade.',250,'paz-eterna',7),
('Coroa Nobreza','Combinação de girassol e crisântemos amarelos, para uma homenagem sofisticada.',450,'nobreza',8),
('Coroa Majestade','Coroa de flores brancas, rosas e crisântemos. Homenagem imponente e marcante.',550,'majestade',9),
('Coroa Esperança','Coroa delicada com flores amarelas, lírios brancos e folhagens verdes, simbolizando esperança e renovação.',350,'esperanca',10),
('Coroa Harmonia','Composição elegante com orquídeas roxas e crisântemos brancos, transmitindo harmonia e paz interior.',500,'harmonia',11),
('Coroa Dignidade','Arranjo clássico com rosas vermelhas e brancas, cravos e folhagens exuberantes para uma homenagem digna.',700,'dignidade',12),
('Coroa Pureza','Composição toda em rosas brancas e mosquitinhos, representando pureza e leveza na despedida.',350,'pureza',13),
('Coroa Resplendor','Arranjo vibrante com girassóis e gérberas laranjas, irradiando luz e energia em homenagem à vida.',800,'resplendor',14),
('Coroa Ternura','Composição suave, expressando carinho e ternura.',900,'ternura',15),
('Coroa Glória','Arranjo grandioso com rosas, lírios brancos e folhagens nobres para uma homenagem marcante.',900,'gloria',16),
('Coroa Carinho','Arranjo redondo todo em flores brancas, com crisântemos, margaridas e folhagens verdes, transmitindo paz e singeleza.',169.99,'carinho',17),
('Coroa Afeto','Arranjo redondo e colorido com crisântemos brancos, flores amarelas, rosas e lilases, para uma homenagem afetuosa.',169.99,'afeto',18);