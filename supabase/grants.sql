-- =====================================================================
-- Ruxsatlar: faqat tizimga kirgan foydalanuvchilar (authenticated) jadvallarga
-- murojaat qila oladi. Kim NIMANI ko'rishini RLS qoidalari hal qiladi:
--   admin  -> hammasi;   client -> faqat menu_items (o'qish).
-- Tizimga kirmaganlar (anon) hech narsani ko'rmaydi.
-- =====================================================================
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.profiles, public.products, public.menu_items,
  public.restaurant_tables, public.reservations, public.orders
to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;
