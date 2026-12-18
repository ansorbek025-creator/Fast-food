import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat, FileClock, LayoutGrid, Minus, Pencil, Plus, ShoppingCart, QrCode, Search, StickyNote, Trash2, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PaymentModal from '../components/PaymentModal';
import FoodImg from '../components/FoodImg';
import { useApp } from '../context/AppContext';
import { brands, categories, money } from '../data';

export default function Pos() {
  const app = useApp();
  const { products, tables } = app;
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [catSelect, setCatSelect] = useState('');
  const [brand, setBrand] = useState('');
  const [existing, setExisting] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [noteFor, setNoteFor] = useState(null);
  const [showDrafts, setShowDrafts] = useState(false);

  const activeCat = catSelect || cat;
  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          (activeCat === 'All' || p.category === activeCat) &&
          (!brand || p.brand === brand) &&
          p.name.toLowerCase().includes(query.toLowerCase())
      ),
    [products, activeCat, brand, query]
  );

  const cartItems = app.cart.filter((i) => i.name.toLowerCase().includes(existing.toLowerCase()));
  const inCart = (id) => app.cart.find((i) => i.id === id);

  const requireCart = (fn) => () => {
    if (!app.cart.length) return app.notify('Add products to the order first');
    fn();
  };

  const kot = requireCart(() => app.notify(`KOT for Order #${app.orderNo} sent to kitchen`));
  const billPrint = requireCart(() => {
    app.completeOrder('Cash');
    app.notify('Bill printed & order completed');
  });

  return (
    <div className="pos-page">
      <PageHeader title="Point of Sale (POS)" crumb="Pos">
        <button className="btn btn-orange" onClick={() => { app.cart.length && app.saveDraft(); }}>
          <Plus size={16} /> New
        </button>
        <button className="btn btn-outline" onClick={() => navigate('/tables/qr')}><QrCode size={15} /> QR Menu Orders</button>
        <button className="btn btn-outline" onClick={() => setShowDrafts(true)}>
          <FileClock size={15} /> Draft List {app.drafts.length > 0 && <span className="count">{app.drafts.length}</span>}
        </button>
        <button className="btn btn-outline" onClick={() => navigate('/tables')}><LayoutGrid size={15} /> Table Order</button>
      </PageHeader>

      <div className="pos-grid">
        {/* Products */}
        <section className="card products-panel">
          <div className="filters">
            <label className="search grow">
              <Search size={15} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search in products" />
            </label>
            <select className="select" value={catSelect} onChange={(e) => setCatSelect(e.target.value)}>
              <option value="">All Category</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className="select" value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="">Select Brand</option>
              {brands.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>

          <div className="chips">
            {['All', ...categories].map((c) => (
              <button key={c} className={`chip ${activeCat === c ? 'active' : ''}`}
                onClick={() => { setCat(c); setCatSelect(''); }}>
                {c === 'All' ? 'Show All' : c}
              </button>
            ))}
          </div>

          <div className="product-grid">
            {list.map((p) => {
              const item = inCart(p.id);
              return (
                <button key={p.id} className={`product ${item ? 'selected' : ''}`} onClick={() => app.addToCart(p)}>
                  <div className="product-img"><FoodImg name={p.name} emoji={p.emoji} /></div>
                  <div className="product-name">{p.name}</div>
                  <div className="product-price">{money(p.price)}</div>
                  {item ? <span className="product-qty">{item.qty}</span> : <span className="product-add"><Plus size={12} strokeWidth={3} /></span>}
                </button>
              );
            })}
            {!list.length && <div className="empty">No products found</div>}
          </div>
        </section>

        {/* Order */}
        <aside className="card order-panel">
          <label className="search">
            <Search size={15} />
            <input value={existing} onChange={(e) => setExisting(e.target.value)} placeholder="Search in Existing" />
          </label>
          <div className="row2">
            <select className="select" value={app.dining} onChange={(e) => app.setDining(e.target.value)}>
              <option value="">Select Dining</option>
              <option>Dine In</option>
              <option>Pickup</option>
              <option>Delivery</option>
            </select>
            <select className="select" value={app.table} onChange={(e) => app.setTable(e.target.value)}>
              <option value="">Select Table</option>
              {tables.map((t) => <option key={t.id} value={t.name}>{t.name} ({t.area})</option>)}
            </select>
          </div>

          <div className="order-title"><ChefHat size={18} /> Order #{app.orderNo}</div>

          <div className="order-items">
            {cartItems.map((i, idx) => (
              <div key={i.id} className="order-item">
                <div className="oi-top">
                  <span className="oi-name">{i.name}</span>
                  <button className={`del ${idx === 0 ? 'solid' : ''}`} onClick={() => app.removeItem(i.id)}><Trash2 size={13} /></button>
                </div>
                <div className="oi-price">{money(i.price)} × {i.qty} = <b>{money(i.price * i.qty)}</b></div>
                {i.note && <div className="oi-note">“{i.note}”</div>}
                <div className="oi-bottom">
                  <div className="qty">
                    <button onClick={() => app.changeQty(i.id, -1)}><Minus size={11} /></button>
                    <span>{i.qty}</span>
                    <button className="plus" onClick={() => app.changeQty(i.id, 1)}><Plus size={11} /></button>
                  </div>
                  <button className="notes-btn" onClick={() => setNoteFor(i)}><StickyNote size={12} /> Add Notes</button>
                </div>
              </div>
            ))}
            {!app.cart.length && (
              <div className="empty small">
                <span className="empty-icon"><ShoppingCart size={26} strokeWidth={1.7} /></span>
                No items yet — tap a product to add it.
              </div>
            )}
          </div>

          <div className="totals">
            <div><span>Sub total :</span><span>{money(app.totals.subtotal)}</span></div>
            <div><span>Product Discount :</span><span>{money(app.totals.productDiscount)}</span></div>
            <div><span>Extra Discount :</span><span className="with-icon"><Pencil size={11} /> {money(app.totals.extraDiscount)}</span></div>
            <div><span>Coupon discount :</span><span className="with-icon"><Pencil size={11} /> {money(app.totals.coupon)}</span></div>
            <div className="grand"><span>Total :</span><span>{money(app.totals.total)}</span></div>
          </div>

          <div className="order-actions">
            <div className="row-kot">
              <button className="btn btn-dark grow" onClick={kot}>KOT &amp; Print</button>
              <button className="btn btn-outline" onClick={app.saveDraft}><FileClock size={14} /> Draft</button>
            </div>
            <div className="row2">
              <button className="btn btn-orange" onClick={requireCart(() => setPayOpen(true))}>Bill &amp; Payment</button>
              <button className="btn btn-green" onClick={billPrint}>Bill &amp; Print</button>
            </div>
          </div>
        </aside>
      </div>

      {payOpen && (
        <PaymentModal
          orderNo={app.orderNo}
          total={app.totals.total}
          onClose={() => setPayOpen(false)}
          onComplete={(method, status) => {
            app.completeOrder(method, status);
            setPayOpen(false);
            app.notify('Payment completed successfully');
          }}
        />
      )}

      {noteFor && (
        <NoteModal
          item={noteFor}
          onClose={() => setNoteFor(null)}
          onSave={(note) => { app.setNote(noteFor.id, note); setNoteFor(null); }}
        />
      )}

      {showDrafts && (
        <div className="modal-backdrop" onClick={() => setShowDrafts(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className="modal-title"><FileClock size={20} /> Draft List</div>
              <button className="icon-btn" onClick={() => setShowDrafts(false)}><X size={18} /></button>
            </div>
            {!app.drafts.length && <div className="empty small">No drafts saved</div>}
            {app.drafts.map((d) => (
              <div key={d.id} className="draft-row">
                <div>
                  <b>Order #{d.id}</b>
                  <div className="muted">{d.cart.length} items · {d.table || 'No table'}</div>
                </div>
                <div className="draft-right">
                  <b>{money(d.total)}</b>
                  <button className="btn btn-orange sm" onClick={() => { app.loadDraft(d); setShowDrafts(false); }}>Open</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NoteModal({ item, onClose, onSave }) {
  const [note, setNote] = useState(item.note || '');
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title"><StickyNote size={20} /> Notes — {item.name}</div>
        </div>
        <textarea className="input" rows={4} autoFocus value={note} onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. No onions, extra spicy..." />
        <div className="modal-foot">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-orange" onClick={() => onSave(note)}>Save Note</button>
        </div>
      </div>
    </div>
  );
}
