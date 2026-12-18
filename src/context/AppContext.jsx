import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as local from '../data';
import { supabase } from '../lib/supabase';
import * as api from '../lib/api';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user, role, isAdmin, restaurant } = useAuth();
  const mainRestaurant = (restaurant?.id ?? 1) === 1;
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [cart, setCart] = useState([]);
  const [orderNo, setOrderNo] = useState(20);
  const [dining, setDining] = useState('');
  const [table, setTable] = useState('');
  const [drafts, setDrafts] = useState([]);
  const [toast, setToast] = useState(null);

  // Ma'lumotlar: Supabase'dan yuklanadi, bo'lmasa mahalliy demo ma'lumotlar
  const [dbProducts, setProducts] = useState(local.products);
  const [menuItems, setMenuItems] = useState(local.menuItems);
  const [tables, setTables] = useState(local.tables);
  const [reservations, setReservations] = useState(local.reservations);
  const [orders, setOrders] = useState(local.initialOrders);
  // 'loading' | 'supabase' | 'local' | 'error'
  const [dbStatus, setDbStatus] = useState(supabase ? 'loading' : 'local');
  const [dbError, setDbError] = useState('');
  const online = dbStatus === 'supabase';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Ma'lumotlar faqat tizimga kirgan foydalanuvchi uchun yuklanadi (RLS)
  useEffect(() => {
    if (!supabase || !user || !role) return;
    setDbStatus('loading');
    if (!isAdmin) {
      // Mijoz: faqat menyu
      setProducts([]); setTables([]); setReservations([]); setOrders([]);
      api.loadMenu()
        .then((items) => { setMenuItems(items); setDbStatus('supabase'); })
        .catch((e) => { setDbError(e.message || String(e)); setDbStatus('error'); });
      return;
    }
    api.loadAll()
      .then((d) => {
        setProducts(d.products);
        setMenuItems(d.menuItems);
        setTables(d.tables);
        setReservations(d.reservations);
        setOrders(d.orders);
        setOrderNo(Math.max(19, ...d.orders.map((o) => o.id)) + 1);
        setDbStatus('supabase');
        // Yangi qo'shilgan taomlar bazada bo'lmasa — avtomatik qo'shish (faqat asosiy oshxonada;
        // super admin yaratgan oshxonalar menyuni noldan o'zi to'ldiradi)
        if (!mainRestaurant) return;
        api.syncMissingMenuItems(local.menuItems, d.menuItems)
          .then((added) => {
            if (!added.length) return;
            setMenuItems((list) => [...list, ...added]);
            notify(`Menyuga ${added.length} ta yangi taom qo'shildi`);
          })
          .catch((e) => console.warn('menu sync:', e));
      })
      .catch((e) => {
        console.warn('Supabase:', e);
        setDbError(e.message || String(e));
        setDbStatus('error');
      });
  }, [user?.id, role]);

  // Admin: mijozlardan yangi buyurtmalar darhol keladi (Supabase Realtime)
  useEffect(() => {
    if (!supabase || !isAdmin) return;
    return api.subscribeOrders((event, row) => {
      if (!row?.id) return;
      const o = api.toOrder(row);
      if (event === 'INSERT') {
        setOrders((list) => (list.some((x) => x.id === o.id) ? list : [o, ...list]));
        if (o.fromClient) notify(`Yangi buyurtma #${o.id} — ${o.customer || 'mijoz'}, $${o.total.toFixed(2)}`);
      } else if (event === 'UPDATE') {
        setOrders((list) => list.map((x) => (x.id === o.id ? o : x)));
      }
    });
  }, [role]);

  const updateOrderStatus = async (id, status) => {
    setOrders((list) => list.map((x) => (x.id === id ? { ...x, status } : x)));
    if (online) api.updateOrderStatus(id, status).catch(fail);
  };

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => setToast(null), 2600);
  };
  const fail = (e) => notify(`Xatolik: ${e.message || e}`);

  // ---------- Savat ----------
  const addToCart = (p) =>
    setCart((c) => {
      const found = c.find((i) => i.id === p.id);
      if (found) return c.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...c, { ...p, qty: 1, note: '' }];
    });
  const changeQty = (id, d) => setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.qty + d) } : i)));
  const removeItem = (id) => setCart((c) => c.filter((i) => i.id !== id));
  const setNote = (id, note) => setCart((c) => c.map((i) => (i.id === id ? { ...i, note } : i)));

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const productDiscount = subtotal >= 50 ? subtotal * 0.05 : 0;
    return { subtotal, productDiscount, extraDiscount: 0, coupon: 0, total: subtotal - productDiscount };
  }, [cart]);

  const resetOrder = () => {
    setCart([]);
    setTable('');
    setDining('');
    setOrderNo((n) => n + 1);
  };

  // ---------- Buyurtmalar ----------
  const completeOrder = (method, status = 'Paid') => {
    const order = {
      id: orderNo,
      table: table || '—',
      type: dining || 'Dine In',
      items: cart.reduce((s, i) => s + i.qty, 0),
      total: Math.round(totals.total * 100) / 100,
      method,
      status,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const lines = cart;
    setOrders((o) => [order, ...o]);
    resetOrder();
    if (online) {
      api.insertOrder(order, lines)
        // Bazada raqam o'zgargan bo'lishi mumkin (boshqa oshxona bilan to'qnashmaslik uchun)
        .then((saved) => setOrders((o) => [saved, ...o.filter((x) => x !== order && x.id !== saved.id)]))
        .catch(fail);
    }
  };

  const saveDraft = () => {
    if (!cart.length) return notify('Cart is empty');
    setDrafts((d) => [{ id: orderNo, cart, table, dining, total: totals.total }, ...d]);
    resetOrder();
    notify('Order saved to drafts');
  };

  const loadDraft = (draft) => {
    setCart(draft.cart);
    setTable(draft.table);
    setDining(draft.dining);
    setOrderNo(draft.id);
    setDrafts((d) => d.filter((x) => x.id !== draft.id));
  };

  // ---------- Menyu ----------
  const saveMenuItem = async (item) => {
    try {
      const saved = online ? await api.saveMenuItem(item) : { ...item, id: item.id || Date.now() };
      setMenuItems((list) => (item.id ? list.map((i) => (i.id === item.id ? saved : i)) : [...list, saved]));
      return true;
    } catch (e) { fail(e); return false; }
  };

  const deleteMenuItem = async (id) => {
    try {
      if (online) await api.deleteMenuItem(id);
      setMenuItems((list) => list.filter((i) => i.id !== id));
    } catch (e) { fail(e); }
  };

  // ---------- Stollar ----------
  const addTable = async (area) => {
    const n = tables.length + 1;
    const t = { id: `T${Date.now()}`, name: `Table-${String(n).padStart(2, '0')}`, area, seats: 4, status: 'available' };
    try {
      const saved = online ? await api.insertTable(t) : t;
      setTables((ts) => [...ts, saved]);
      notify(`Table added to ${area}`);
    } catch (e) { fail(e); }
  };

  // ---------- Bronlar ----------
  const updateReservation = async (id, patch) => {
    setReservations((l) => l.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    if (online) api.updateReservation(id, patch).catch(fail);
  };

  // POS mahsulotlari: products jadvali bo'sh bo'lsa (yangi oshxona) — menyudagi mavjud taomlar
  const products = useMemo(() => (dbProducts.length ? dbProducts : menuItems
    .filter((m) => m.available)
    .map((m) => ({ id: m.id, name: m.name, price: m.price, category: m.category || m.menu, brand: '', emoji: m.emoji, type: m.type }))),
  [dbProducts, menuItems]);

  const value = {
    theme, setTheme,
    cart, addToCart, changeQty, removeItem, setNote, totals,
    orderNo, dining, setDining, table, setTable,
    orders, completeOrder, updateOrderStatus, drafts, saveDraft, loadDraft,
    products, menuItems, saveMenuItem, deleteMenuItem,
    tables, addTable, reservations, updateReservation,
    dbStatus, dbError,
    toast, notify,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
