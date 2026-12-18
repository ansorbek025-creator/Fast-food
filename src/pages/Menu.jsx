import { useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import FoodImg from '../components/FoodImg';
import { useApp } from '../context/AppContext';
import { categories, menus, money } from '../data';

const emptyForm = { name: '', desc: '', menu: menus[0], category: categories[0], type: 'veg', prep: '', available: true, price: '', emoji: '' };

export default function Menu() {
  const [active, setActive] = useState(menus[0]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { notify, menuItems: items, saveMenuItem, deleteMenuItem } = useApp();

  const list = items.filter((i) => i.menu === active && i.name.toLowerCase().includes(q.toLowerCase()));

  const save = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return notify('Name and price are required');
    setSaving(true);
    const ok = await saveMenuItem({ ...form, price: Number(form.price) });
    setSaving(false);
    if (!ok) return;
    setActive(form.menu);
    setForm(null);
    notify('Menu item saved');
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  return (
    <div>
      <PageHeader title="Menus" crumb="Menus">
        <button className="btn btn-orange" onClick={() => setForm({ ...emptyForm, menu: active })}><Plus size={16} /> Add Item</button>
      </PageHeader>

      <div className="menu-layout">
        <div className="card pad menu-tabs">
          {menus.map((m) => (
            <button key={m} className={`menu-tab ${active === m ? 'active' : ''}`} onClick={() => setActive(m)}>
              <span>{m}</span>
              <span className="pill-muted">{items.filter((i) => i.menu === m).length}</span>
            </button>
          ))}
        </div>

        <div className="card pad">
          <div className="filters">
            <label className="search grow">
              <Search size={15} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in products" />
            </label>
          </div>
          <h3 className="section-h">{active}</h3>
          <div className="menu-list">
            {list.map((i) => (
              <div key={i.id} className="menu-row">
                <div className="menu-thumb"><FoodImg name={i.name} emoji={i.emoji} /></div>
                <div className="grow">
                  <div className="menu-name">
                    <span className={`veg-mark ${i.type}`} /> {i.name}
                  </div>
                  <div className="muted small">{i.desc}</div>
                </div>
                <span className={`tag ${i.available ? 'green' : 'red'}`}>{i.available ? 'Available' : 'Unavailable'}</span>
                <b className="menu-price">{money(i.price)}</b>
                <button className="icon-btn" onClick={() => setForm({ ...i })}><Pencil size={15} /></button>
                <button className="icon-btn danger" onClick={() => window.confirm(`Delete "${i.name}"?`) && deleteMenuItem(i.id)}><Trash2 size={15} /></button>
              </div>
            ))}
            {!list.length && <div className="empty small">No items in this menu</div>}
          </div>
          <div className="muted small" style={{ marginTop: 12 }}>Showing {list.length} of {items.filter((i) => i.menu === active).length} results</div>
        </div>
      </div>

      {form && (
        <div className="drawer-backdrop" onClick={() => setForm(null)}>
          <form className="drawer" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="modal-head">
              <div className="modal-title">{form.id ? 'Edit Menu Item' : 'Add Menu Item'}</div>
              <button type="button" className="icon-btn" onClick={() => setForm(null)}><X size={18} /></button>
            </div>
            <label className="field">Item Name (English)<input className="input" value={form.name} onChange={set('name')} placeholder="Pizza" /></label>
            <label className="field">Item Description (English)<textarea className="input" rows={3} value={form.desc} onChange={set('desc')} placeholder="Description" /></label>
            <div className="row2">
              <label className="field">Choose Menu
                <select className="select" value={form.menu} onChange={set('menu')}>{menus.map((m) => <option key={m}>{m}</option>)}</select>
              </label>
              <label className="field">Item Category
                <select className="select" value={form.category} onChange={set('category')}>{categories.map((m) => <option key={m}>{m}</option>)}</select>
              </label>
            </div>
            <div className="field">Type
              <div className="radio-row">
                {[['veg', 'Veg'], ['nonveg', 'Non Veg'], ['egg', 'Egg']].map(([v, l]) => (
                  <label key={v} className={`radio ${form.type === v ? 'on' : ''}`}>
                    <input type="radio" name="type" value={v} checked={form.type === v} onChange={set('type')} />
                    <span className={`veg-mark ${v}`} /> {l}
                  </label>
                ))}
              </div>
            </div>
            <div className="row2">
              <label className="field">Preparation Time (min)<input className="input" type="number" value={form.prep} onChange={set('prep')} placeholder="15" /></label>
              <label className="field">Price ($)<input className="input" type="number" step="0.01" value={form.price} onChange={set('price')} placeholder="10.00" /></label>
            </div>
            <label className="check"><input type="checkbox" checked={form.available} onChange={set('available')} /> Is Available</label>
            <div className="modal-foot">
              <button type="button" className="btn btn-outline" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="btn btn-orange" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
