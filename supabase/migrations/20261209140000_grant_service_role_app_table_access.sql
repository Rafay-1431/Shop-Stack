GRANT USAGE ON SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE public.products
  TO service_role;

GRANT SELECT, INSERT
  ON TABLE public.profiles
  TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE public.cart_items
  TO service_role;

GRANT SELECT, INSERT, UPDATE
  ON TABLE public.orders
  TO service_role;

GRANT SELECT, INSERT, UPDATE
  ON TABLE public.order_items
  TO service_role;

GRANT SELECT, INSERT
  ON TABLE public.contact_messages
  TO service_role;

GRANT USAGE, SELECT
  ON ALL SEQUENCES IN SCHEMA public
  TO service_role;
