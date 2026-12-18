// Supabase bilan ishlash: jadval ustunlari <-> ilovadagi obyektlar.
import { supabase } from './supabase';

const toProduct = (r) => ({ id: r.id, name: r.name, price: Number(r.price), category: r.category, brand: r.brand, emoji: r.emoji, type: r.type });

const toMenuItem = (r) => ({
  id: r.id, menu: r.menu, name: r.name, desc: r.description || '', emoji: r.emoji, price: Number(r.price),
  type: r.type, available: r.available, category: r.category || '', prep: r.prep ?? '',
});
const fromMenuItem = (m) => ({
  menu: m.menu, name: m.name, description: m.desc, emoji: m.emoji, price: Number(m.price),
  type: m.type, available: !!m.available, category: m.category || null, prep: m.prep === '' || m.prep == null ? null : Number(m.prep),
});

const toTable = (r) => ({ id: r.id, name: r.name, area: r.area, seats: r.seats, status: r.status });

const toReservation = (r) => ({
  id: r.id, name: r.name, email: r.email, phone: r.phone, date: r.date_label, guests: r.guests, table: r.table_name || '', status: r.status,
});

export const toOrder = (r) => ({
  id: r.id, table: r.table_name, type: r.type, items: r.items, total: Number(r.total), method: r.method, status: r.status, time: r.time_label,
  customer: r.customer_name || '', phone: r.phone || '', address: r.address || '', note: r.note || '',
  lines: r.lines || [], createdAt: r.created_at, fromClient: !!r.customer_name || !!r.phone,
});

function check({ data, error }) {
  if (error) throw error;
  return data;
}

export async function loadAll() {
  const [products, menuItems, tables, reservations, orders] = await Promise.all([
    supabase.from('products').select('*').order('id'),
    supabase.from('menu_items').select('*').order('id'),
    supabase.from('restaurant_tables').select('*').order('sort'),
    supabase.from('reservations').select('*').order('id'),
    supabase.from('orders').select('*').order('id', { ascending: false }).limit(200),
  ]).then((rs) => rs.map(check));
  return {
    products: products.map(toProduct),
    menuItems: menuItems.map(toMenuItem),
    tables: tables.map(toTable),
    reservations: reservations.map(toReservation),
    orders: orders.map(toOrder),
  };
}

// Admin: data.js dagi, lekin bazada YO'Q taomlarni bazaga qo'shadi (nom + bo'lim bo'yicha)
export async function syncMissingMenuItems(localItems, dbItems) {
  const key = (i) => `${i.menu}|${i.name}`.toLowerCase();
  // Bir marta qo'shilgan yoki admin o'chirgan taom qayta qo'shilmaydi
  const done = new Set(JSON.parse(localStorage.getItem('menu-synced') || '[]'));
  const have = new Set(dbItems.map(key));
  const missing = localItems.filter((i) => !have.has(key(i)) && !done.has(key(i)));
  const markDone = () => {
    localItems.forEach((i) => done.add(key(i)));
    localStorage.setItem('menu-synced', JSON.stringify([...done]));
  };
  if (!missing.length) { markDone(); return []; }
  const rows = missing.map((m) => fromMenuItem({ ...m, prep: '' }));
  const added = check(await supabase.from('menu_items').insert(rows).select()).map(toMenuItem);
  markDone(); // faqat muvaffaqiyatli qo'shilgandan keyin
  return added;
}

// Mijoz uchun: faqat menyu (RLS boshqa jadvallarni baribir bermaydi)
export async function loadMenu() {
  return check(await supabase.from('menu_items').select('*').order('id')).map(toMenuItem);
}

// Mijoz buyurtmasi: narx/jami bazada (trigger) menyudan qayta hisoblanadi
export async function placeClientOrder({ type, table, name, phone, address, note, cart }) {
  const row = {
    type, table_name: table || null, customer_name: name, phone, address, note,
    time_label: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    lines: cart.map((i) => ({ id: i.id, qty: i.qty })),
  };
  return toOrder(check(await supabase.from('orders').insert(row).select().single()));
}

export async function loadMyOrders(userId) {
  const rows = check(await supabase.from('orders').select('*').eq('created_by', userId).order('id', { ascending: false }).limit(30));
  return rows.map(toOrder);
}

export async function updateOrderStatus(id, status) {
  return toOrder(check(await supabase.from('orders').update({ status }).eq('id', id).select().single()));
}

export function subscribeOrders(onChange) {
  const ch = supabase
    .channel('orders-admin')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (p) => onChange(p.eventType, p.new))
    .subscribe();
  return () => supabase.removeChannel(ch);
}

export async function insertOrder(o, cart) {
  const row = {
    id: o.id, table_name: o.table, type: o.type, items: o.items, total: o.total, method: o.method, status: o.status,
    time_label: o.time, lines: cart.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, note: i.note || '' })),
  };
  return toOrder(check(await supabase.from('orders').insert(row).select().single()));
}

export async function saveMenuItem(m) {
  const q = m.id
    ? supabase.from('menu_items').update(fromMenuItem(m)).eq('id', m.id)
    : supabase.from('menu_items').insert(fromMenuItem(m));
  return toMenuItem(check(await q.select().single()));
}

export async function deleteMenuItem(id) {
  check(await supabase.from('menu_items').delete().eq('id', id));
}

export async function insertTable(t) {
  return toTable(check(await supabase.from('restaurant_tables').insert({ ...t, sort: Date.now() % 1000000000 }).select().single()));
}

export async function updateReservation(id, patch) {
  const row = {};
  if ('table' in patch) row.table_name = patch.table || null;
  if ('status' in patch) row.status = patch.status;
  return toReservation(check(await supabase.from('reservations').update(row).eq('id', id).select().single()));
}
