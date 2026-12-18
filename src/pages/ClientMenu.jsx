import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bike, CheckCircle2, ClipboardList, Heart, LayoutDashboard, LogOut, Minus, Moon, Plus, Search,
  ShoppingBag, ShoppingCart, Sun, Trash2, UtensilsCrossed, X,
} from 'lucide-react';
import Logo from '../components/Logo';
import FoodImg from '../components/FoodImg';
import { initials } from '../components/Sidebar';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import * as api from '../lib/api';
import { menus, money } from '../data';

const typeLabel = { veg: 'Vegetarian', nonveg: "Go'shtli", egg: 'Tuxumli' };
const orderTypes = [
  { key: 'Dine In', label: 'Zalda', icon: UtensilsCrossed },
  { key: 'Pickup', label: 'Olib ketish', icon: ShoppingBag },
  { key: 'Delivery', label: 'Yetkazish', icon: Bike },
];
const statusInfo = {
  Pending: ['Qabul qilindi', 'orange'],
  Paid: ['Tayyor / to\'langan', 'green'],
  Due: ['To\'lov kutilmoqda', 'red'],
  Cancelled: ['Bekor qilindi', 'gray'],
};

// Savat — brauzerda saqlanadi (sahifa yangilansa ham yo'qolmaydi)
function useCart(userId) {
  const key = `client-cart:${userId || 'guest'}`;
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(cart)); }, [key, cart]);
  const qtyOf = (id) => cart.find((i) => i.id === id)?.qty || 0;
  const add = (item) => setCart((c) => (c.some((i) => i.id === item.id)
    ? c.map((i) => (i.id === item.id ? { ...i, qty: Math.min(50, i.qty + 1) } : i))
    : [...c, { id: item.id, name: item.name, price: item.price, emoji: item.emoji, qty: 1 }]));
  const dec = (id) => setCart((c) => c.flatMap((i) => (i.id !== id ? [i] : i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : [])));
  const remove = (id) => setCart((c) => c.filter((i) => i.id !== id));
  const clear = () => setCart([]);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  return { cart, setCart, qtyOf, add, dec, remove, clear, count, total };
}

function Stepper({ qty, onDec, onInc, small }) {
  return (
    <div className={`stepper ${small ? 'sm' : ''}`}>
      <button onClick={onDec} aria-label="Kamaytirish"><Minus size={small ? 12 : 14} /></button>
      <span>{qty}</span>
      <button onClick={onInc} aria-label="Ko'paytirish"><Plus size={small ? 12 : 14} /></button>
    </div>
  );
}

// Mijozlar oynasi: menyu, narxlar, savat va buyurtma
export default function ClientMenu() {
  const { menuItems, theme, setTheme, dbStatus, notify } = useApp();
  const { profile, user, isAdmin, signOut, enabled } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState('All');
  const [q, setQ] = useState('');
  const [drawer, setDrawer] = useState(null); // null | 'cart' | 'orders'
  const cart = useCart(user?.id);

  // Menyudagi narx/mavjudlik o'zgarsa, savatdagini yangilash
  useEffect(() => {
    if (!menuItems.length) return;
    cart.setCart((c) => c.flatMap((i) => {
      const m = menuItems.find((x) => x.id === i.id);
      return m && m.available ? [{ ...i, name: m.name, price: m.price, emoji: m.emoji }] : [];
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuItems]);

  const allMenus = useMemo(
    () => [...menus, ...new Set(menuItems.map((i) => i.menu).filter((m) => !menus.includes(m)))].filter((m) => menuItems.some((i) => i.menu === m)),
    [menuItems]
  );

  const groups = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = menuItems.filter(
      (i) => (active === 'All' || i.menu === active) &&
        (!query || i.name.toLowerCase().includes(query) || (i.desc || '').toLowerCase().includes(query))
    );
    return allMenus.map((m) => [m, list.filter((i) => i.menu === m)]).filter(([, items]) => items.length);
  }, [menuItems, allMenus, active, q]);
  const total = groups.reduce((s, [, items]) => s + items.length, 0);

  return (
    <div className={`client ${cart.count ? 'has-cart' : ''}`}>
      <header className="client-top">
        <div className="client-top-inner">
          <Logo size={34} />
          <label className="search client-search">
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Taom qidirish…" />
          </label>
          <div className="client-actions">
            {isAdmin && (
              <button className="btn btn-outline sm" onClick={() => navigate('/pos')} title="Admin panel">
                <LayoutDashboard size={14} /> <span className="hide-sm">Admin panel</span>
              </button>
            )}
            <button className="icon-btn" title="Buyurtmalarim" onClick={() => setDrawer('orders')}>
              <ClipboardList size={18} />
            </button>
            <button className="icon-btn cart-icon" title="Savat" onClick={() => setDrawer('cart')}>
              <ShoppingCart size={18} />
              {cart.count > 0 && <span className="cart-badge">{cart.count}</span>}
            </button>
            <button className="icon-btn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {profile && (
              <div className="client-user">
                <div className="avatar sm">{initials(profile.name)}</div>
                <span className="hide-sm ellipsis">{profile.name}</span>
              </div>
            )}
            {enabled && (
              <button className="icon-btn" title="Chiqish" onClick={async () => { await signOut(); navigate('/login'); }}>
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>
      </header>

      <section className="client-hero">
        <div className="client-hero-inner">
          <div>
            <span className="client-hero-badge"><UtensilsCrossed size={13} /> Bugungi menyu</span>
            <h1>Mazali taomlar — <span>bir qarashda</span></h1>
            <p>Taomni tanlang, savatga qo'shing va buyurtma bering. Zalda, olib ketish yoki yetkazib berish.</p>
          </div>
          <div className="client-hero-stats">
            <div><b>{menuItems.length}</b><span>taom</span></div>
            <div><b>{allMenus.length}</b><span>bo'lim</span></div>
          </div>
        </div>
      </section>

      <nav className="client-tabs">
        <div className="client-tabs-inner">
          {['All', ...allMenus].map((m) => (
            <button key={m} className={`chip ${active === m ? 'active' : ''}`} onClick={() => setActive(m)}>
              {m === 'All' ? 'Hammasi' : m}
            </button>
          ))}
        </div>
      </nav>

      <main className="client-main">
        {dbStatus === 'loading' && <div className="splash small-splash"><span className="spinner" /></div>}
        {dbStatus !== 'loading' && !total && <div className="empty">Hech narsa topilmadi</div>}
        {groups.map(([menu, items]) => (
          <section key={menu} className="client-section">
            <div className="client-section-head">
              <h2>{menu}</h2>
              <span className="pill-muted">{items.length} ta</span>
            </div>
            <div className="client-grid">
              {items.map((i) => {
                const qty = cart.qtyOf(i.id);
                return (
                  <article key={i.id} className={`client-card ${i.available ? '' : 'off'} ${qty ? 'in-cart' : ''}`}>
                    <div className="client-img">
                      <FoodImg name={i.name} emoji={i.emoji} />
                      {!i.available && <span className="client-off">Hozir mavjud emas</span>}
                      {qty > 0 && <span className="client-qty-badge">{qty}</span>}
                    </div>
                    <div className="client-body">
                      <div className="client-name">
                        <span className={`veg-mark ${i.type}`} title={typeLabel[i.type]} />
                        <h3>{i.name}</h3>
                      </div>
                      {i.desc && <p className="client-desc">{i.desc}</p>}
                      <div className="client-buy">
                        <div className="client-price">{money(i.price)}</div>
                        {i.available && (qty ? (
                          <Stepper qty={qty} onDec={() => cart.dec(i.id)} onInc={() => cart.add(i)} />
                        ) : (
                          <button className="btn btn-orange add-btn" onClick={() => cart.add(i)}>
                            <Plus size={15} /> <span>Qo'shish</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      <footer className="client-foot">© {new Date().getFullYear()} RestoPOS · <Heart size={12} className="foot-heart" /> Yoqimli ishtaha!</footer>

      {cart.count > 0 && !drawer && (
        <button className="cart-bar" onClick={() => setDrawer('cart')}>
          <span className="cart-bar-icon"><ShoppingCart size={18} /><i>{cart.count}</i></span>
          <span className="cart-bar-text">Savatni ko'rish</span>
          <b>{money(cart.total)}</b>
        </button>
      )}

      {drawer && (
        <CartDrawer
          tab={drawer}
          setTab={setDrawer}
          cart={cart}
          profile={profile}
          user={user}
          notify={notify}
          onClose={() => setDrawer(null)}
        />
      )}
    </div>
  );
}

function CartDrawer({ tab, setTab, cart, profile, user, notify, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(null);
  const [myOrders, setMyOrders] = useState(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const loadOrders = () => {
    if (!supabase || !user) return setMyOrders([]);
    api.loadMyOrders(user.id).then(setMyOrders).catch((e) => { setMyOrders([]); notify(`Xatolik: ${e.message}`); });
  };
  useEffect(() => { if (tab === 'orders') loadOrders(); /* eslint-disable-next-line */ }, [tab]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = {
        type: 'Dine In',
        table: '',
        name: profile?.name || profile?.email || '',
        phone: '',
        address: '',
        note: '',
        cart: cart.cart,
      };
      const order = supabase
        ? await api.placeClientOrder(payload)
        : { id: Math.floor(Math.random() * 900) + 100, total: cart.total, items: cart.count, status: 'Pending' };
      setPlaced(order);
      cart.clear();
    } catch (err) {
      setError(err.message?.includes('row-level security')
        ? "Buyurtma berish hali yoqilmagan. Admin supabase/client_orders.sql faylini ishga tushirishi kerak."
        : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer client-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="seg-tabs">
            <button className={tab === 'cart' ? 'on' : ''} onClick={() => setTab('cart')}>
              <ShoppingCart size={15} /> Savat {cart.count > 0 && <span className="count">{cart.count}</span>}
            </button>
            <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>
              <ClipboardList size={15} /> Buyurtmalarim
            </button>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        {tab === 'cart' && placed && (
          <div className="placed">
            <CheckCircle2 size={64} strokeWidth={1.6} />
            <h3>Buyurtma #{placed.id} qabul qilindi!</h3>
            <p className="muted">{placed.items} ta taom · jami <b>{money(placed.total)}</b></p>
            <p className="muted small">Holatini “Buyurtmalarim” bo'limida kuzatishingiz mumkin.</p>
            <div className="placed-actions">
              <button className="btn btn-outline" onClick={() => { setPlaced(null); setTab('orders'); }}>Buyurtmalarim</button>
              <button className="btn btn-orange" onClick={() => { setPlaced(null); onClose(); }}>Menyuga qaytish</button>
            </div>
          </div>
        )}

        {tab === 'cart' && !placed && !cart.count && (
          <div className="empty">
            <span className="empty-icon"><ShoppingCart size={30} strokeWidth={1.7} /></span>
            Savat bo'sh — menyudan taom qo'shing.
            <button className="btn btn-orange" onClick={onClose}>Menyuni ko'rish</button>
          </div>
        )}

        {tab === 'cart' && !placed && cart.count > 0 && (
          <form className="cart-form" onSubmit={submit}>
            <div className="cart-lines">
              {cart.cart.map((i) => (
                <div key={i.id} className="cart-line">
                  <div className="menu-thumb"><FoodImg name={i.name} emoji={i.emoji} /></div>
                  <div className="grow">
                    <div className="cart-line-name">{i.name}</div>
                    <div className="muted small">{money(i.price)} × {i.qty} = <b className="text-orange">{money(i.price * i.qty)}</b></div>
                  </div>
                  <Stepper small qty={i.qty} onDec={() => cart.dec(i.id)} onInc={() => cart.add(i)} />
                  <button type="button" className="icon-btn danger" onClick={() => cart.remove(i.id)}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>

            <div className="cart-total">
              <span>Jami ({cart.count} ta)</span>
              <b>{money(cart.total)}</b>
            </div>
            {error && <div className="auth-error">{error}</div>}
            <button className="btn btn-orange cart-submit" disabled={busy}>
              {busy ? 'Yuborilmoqda…' : `Buyurtma berish · ${money(cart.total)}`}
            </button>
            <p className="muted small center">To'lov joyida: naqd yoki karta orqali</p>
          </form>
        )}

        {tab === 'orders' && (
          <div className="my-orders">
            {myOrders === null && <div className="splash small-splash"><span className="spinner" /></div>}
            {myOrders?.length === 0 && <div className="empty">Hali buyurtma bermagansiz</div>}
            {myOrders?.map((o) => {
              const [label, tone] = statusInfo[o.status] || [o.status, 'gray'];
              return (
                <div key={o.id} className="my-order">
                  <div className="my-order-top">
                    <b>#{o.id}</b>
                    <span className="muted small">{o.createdAt ? new Date(o.createdAt).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : o.time}</span>
                    <span className={`tag ${tone}`}>{label}</span>
                  </div>
                  <div className="my-order-lines">
                    {o.lines.map((l, i) => <span key={i}>{l.qty}× {l.name}</span>)}
                  </div>
                  <div className="my-order-foot">
                    <span className="muted small">{orderTypes.find((t) => t.key === o.type)?.label || o.type}{o.table && o.table !== '—' ? ` · ${o.table}` : ''}</span>
                    <b>{money(o.total)}</b>
                  </div>
                </div>
              );
            })}
            {myOrders?.length > 0 && <button className="btn btn-outline" onClick={loadOrders}>Yangilash</button>}
          </div>
        )}
      </aside>
    </div>
  );
}
