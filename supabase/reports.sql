-- =====================================================================
-- DAROMAD HISOBOTLARI (Supabase Table Editor'da ko'rinadi)
-- Dashboard → SQL Editor → New query → shu faylni qo'ying → Run
-- Saytga hech qanday ta'sir qilmaydi. Qayta ishga tushirish xavfsiz.
--
-- Daromad = faqat "Paid" (to'langan) buyurtmalar.
-- Sana/vaqt Toshkent vaqti bo'yicha hisoblanadi.
-- security_invoker = true → saytdan faqat ADMIN ko'ra oladi (RLS qoidalari amal qiladi).
-- =====================================================================

-- 1) Umumiy ko'rsatkichlar (bitta qator)
create or replace view public.report_summary with (security_invoker = true) as
select
  coalesce(sum(total) filter (where status = 'Paid'), 0)::numeric(12,2)                                as total_revenue,
  count(*) filter (where status = 'Paid')                                                              as paid_orders,
  count(*) filter (where status = 'Pending')                                                           as pending_orders,
  count(*) filter (where status = 'Due')                                                               as due_orders,
  count(*) filter (where status = 'Cancelled')                                                         as cancelled_orders,
  coalesce(sum(total) filter (where status = 'Due'), 0)::numeric(12,2)                                 as due_amount,
  coalesce(round(avg(total) filter (where status = 'Paid'), 2), 0)                                     as average_check,
  coalesce(sum(total) filter (where status = 'Paid'
    and (created_at at time zone 'Asia/Tashkent')::date = (now() at time zone 'Asia/Tashkent')::date), 0)::numeric(12,2) as today_revenue,
  coalesce(sum(total) filter (where status = 'Paid'
    and date_trunc('month', created_at at time zone 'Asia/Tashkent') = date_trunc('month', now() at time zone 'Asia/Tashkent')), 0)::numeric(12,2) as this_month_revenue,
  (select count(*) from public.menu_items)                                                             as menu_items_count,
  (select count(*) from public.profiles where role = 'client')                                         as clients_count
from public.orders;

-- 2) Kunlik daromad
create or replace view public.report_daily_revenue with (security_invoker = true) as
select
  (created_at at time zone 'Asia/Tashkent')::date                       as day,
  count(*) filter (where status = 'Paid')                               as paid_orders,
  coalesce(sum(total) filter (where status = 'Paid'), 0)::numeric(12,2) as revenue,
  coalesce(round(avg(total) filter (where status = 'Paid'), 2), 0)      as average_check,
  count(*)                                                              as all_orders
from public.orders
group by 1
order by 1 desc;

-- 3) Oylik daromad
create or replace view public.report_monthly_revenue with (security_invoker = true) as
select
  to_char(date_trunc('month', created_at at time zone 'Asia/Tashkent'), 'YYYY-MM') as month,
  count(*) filter (where status = 'Paid')                               as paid_orders,
  coalesce(sum(total) filter (where status = 'Paid'), 0)::numeric(12,2) as revenue
from public.orders
group by 1
order by 1 desc;

-- 4) Qaysi taom qancha sotildi va qancha daromad keltirdi
create or replace view public.report_dish_sales with (security_invoker = true) as
select
  l.value->>'name'                                                   as dish,
  sum((l.value->>'qty')::int)                                        as qty_sold,
  sum((l.value->>'qty')::int * (l.value->>'price')::numeric)::numeric(12,2) as revenue,
  count(distinct o.id)                                               as orders_count,
  max(o.created_at)                                                  as last_sold_at
from public.orders o
cross join lateral jsonb_array_elements(o.lines) as l(value)
where o.status = 'Paid'
group by 1
order by revenue desc;

-- 5) Menyu bo'limlari bo'yicha (Uzbek, Fast Food, ...)
create or replace view public.report_menu_sales with (security_invoker = true) as
select
  coalesce(m.menu, 'POS / boshqa')                                   as menu,
  sum((l.value->>'qty')::int)                                        as qty_sold,
  sum((l.value->>'qty')::int * (l.value->>'price')::numeric)::numeric(12,2) as revenue
from public.orders o
cross join lateral jsonb_array_elements(o.lines) as l(value)
left join public.menu_items m on lower(m.name) = lower(l.value->>'name')
where o.status = 'Paid'
group by 1
order by revenue desc;

-- 6) To'lov turi bo'yicha (Cash, Card, UPI, DUE)
create or replace view public.report_payment_methods with (security_invoker = true) as
select
  coalesce(method, '—')                                              as method,
  count(*)                                                           as orders,
  coalesce(sum(total), 0)::numeric(12,2)                             as revenue
from public.orders
where status = 'Paid'
group by 1
order by revenue desc;

-- 7) Buyurtma turi bo'yicha (Dine In, Pickup, Delivery)
create or replace view public.report_order_types with (security_invoker = true) as
select
  coalesce(type, '—')                                                as order_type,
  count(*)                                                           as orders,
  coalesce(sum(total), 0)::numeric(12,2)                             as revenue
from public.orders
where status = 'Paid'
group by 1
order by revenue desc;

-- 8) Mijozlar bo'yicha (kim qancha buyurtma berdi)
create or replace view public.report_customers with (security_invoker = true) as
select
  coalesce(p.full_name, nullif(o.customer_name, ''), 'POS')          as customer,
  p.email,
  count(*)                                                           as orders,
  count(*) filter (where o.status = 'Paid')                          as paid_orders,
  coalesce(sum(o.total) filter (where o.status = 'Paid'), 0)::numeric(12,2) as spent,
  max(o.created_at)                                                  as last_order_at
from public.orders o
left join public.profiles p on p.id = o.created_by
group by 1, 2
order by spent desc;

-- 9) Menyu va narxlar (bo'lim, taom, narx, mavjudligi)
create or replace view public.report_menu_prices with (security_invoker = true) as
select menu, name as dish, price, available, type
from public.menu_items
order by menu, name;

-- Saytdan faqat tizimga kirganlar so'rashi mumkin (amalda faqat admin ma'lumot oladi — RLS)
grant select on
  public.report_summary, public.report_daily_revenue, public.report_monthly_revenue,
  public.report_dish_sales, public.report_menu_sales, public.report_payment_methods,
  public.report_order_types, public.report_customers, public.report_menu_prices
to authenticated;
