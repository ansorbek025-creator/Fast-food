-- =====================================================================
-- Mijoz buyurtmalari (savat orqali). Qayta ishga tushirish xavfsiz.
-- Dashboard → SQL Editor → New query → shu faylni qo'ying → Run
-- =====================================================================

-- Mijoz ma'lumotlari uchun ustunlar
alter table public.orders add column if not exists customer_name text;
alter table public.orders add column if not exists phone text;
alter table public.orders add column if not exists address text;
alter table public.orders add column if not exists note text;

-- Buyurtma raqami avtomatik (mijoz raqam yubormaydi)
create sequence if not exists public.orders_id_seq;
select setval('public.orders_id_seq', greatest((select coalesce(max(id), 0) from public.orders), 1));
alter table public.orders alter column id set default nextval('public.orders_id_seq');
grant usage, select on sequence public.orders_id_seq to authenticated;

-- Mijoz buyurtmasi: narx, jami va soni BAZADA menyudan qayta hisoblanadi.
-- Mijoz narxni yoki holatni o'zi belgilay olmaydi.
create or replace function public.prepare_client_order()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  l jsonb;
  m record;
  q int;
  new_lines jsonb := '[]'::jsonb;
  t numeric := 0;
  n int := 0;
begin
  if auth.uid() is null or public.is_admin() then
    return new; -- admin (POS) yoki SQL Editor o'z buyurtmasini o'zi yozadi
  end if;

  new.id := greatest(nextval('public.orders_id_seq'), (select coalesce(max(id), 0) + 1 from public.orders));
  perform setval('public.orders_id_seq', new.id);
  new.created_by := auth.uid();
  new.status := 'Pending';
  new.method := 'Cash';
  new.customer_name := left(coalesce(new.customer_name, ''), 80);
  new.phone := left(coalesce(new.phone, ''), 30);
  new.address := left(coalesce(new.address, ''), 200);
  new.note := left(coalesce(new.note, ''), 300);
  new.table_name := left(coalesce(nullif(new.table_name, ''), '—'), 30);
  if new.type not in ('Dine In', 'Pickup', 'Delivery') then new.type := 'Pickup'; end if;

  for l in select * from jsonb_array_elements(coalesce(new.lines, '[]'::jsonb)) loop
    q := (l->>'qty')::int;
    if q is null or q < 1 or q > 50 then
      raise exception 'Noto''g''ri miqdor';
    end if;
    select id, name, price, available into m from public.menu_items where id = (l->>'id')::bigint;
    if not found then raise exception 'Taom topilmadi'; end if;
    if not m.available then raise exception '"%" hozir mavjud emas', m.name; end if;
    new_lines := new_lines || jsonb_build_object('id', m.id, 'name', m.name, 'price', m.price, 'qty', q);
    t := t + m.price * q;
    n := n + q;
  end loop;

  if n = 0 then raise exception 'Savat bo''sh'; end if;
  new.lines := new_lines;
  new.total := t;
  new.items := n;
  return new;
end; $$;

drop trigger if exists prepare_client_order on public.orders;
create trigger prepare_client_order before insert on public.orders
  for each row execute function public.prepare_client_order();

-- Mijoz buyurtmani yangilay olmaydi (holatni faqat admin o'zgartiradi) — "admin: all" qoidasi buni ta'minlaydi.
-- Mijoz: buyurtma bera oladi va faqat O'Z buyurtmalarini ko'radi
drop policy if exists "orders: client insert" on public.orders;
create policy "orders: client insert" on public.orders for insert to authenticated
  with check (created_by = auth.uid());
drop policy if exists "orders: client read own" on public.orders;
create policy "orders: client read own" on public.orders for select to authenticated
  using (created_by = auth.uid());

-- Admin panelga yangi buyurtmalar darhol kelishi uchun (Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
