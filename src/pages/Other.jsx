import { useState } from 'react';
import { Download, Plus, Search, Star } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { customers, deliveryExecutives, money, staff, testimonials } from '../data';

const tone = { Available: 'green', Active: 'green', Paid: 'green', 'On Delivery': 'orange', Pending: 'orange', Due: 'red', Offline: 'red', Inactive: 'red' };

function SimpleTable({ title, addLabel, columns, rows }) {
  const [q, setQ] = useState('');
  const list = rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHeader title={title}>
        {addLabel && <button className="btn btn-orange"><Plus size={16} /> {addLabel}</button>}
      </PageHeader>
      <div className="card pad">
        <div className="filters">
          <label className="search grow">
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search in ${title.toLowerCase()}`} />
          </label>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>{columns.map((c) => <th key={c.key} className={c.right ? 'right' : ''}>{c.label}</th>)}</tr></thead>
            <tbody>
              {list.map((r, i) => (
                <tr key={r.id ?? i}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.right ? 'right' : ''}>
                      {c.render ? c.render(r) : c.tag ? <span className={`tag ${tone[r[c.key]] || 'gray'}`}>{r[c.key]}</span> : r[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
              {!list.length && <tr><td colSpan={columns.length} className="empty small">Nothing found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const person = (r) => (
  <div className="person"><div className="avatar xs">{r.name.split(' ').map((s) => s[0]).join('')}</div><b>{r.name}</b></div>
);

export const Customers = () => (
  <SimpleTable title="Customer" addLabel="Add Customer" rows={customers} columns={[
    { key: 'name', label: 'Name', render: person },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'orders', label: 'Orders' },
    { key: 'spent', label: 'Total Spent', right: true, render: (r) => <b>{money(r.spent)}</b> },
  ]} />
);

export const DeliveryExecutives = () => (
  <SimpleTable title="Delivery Executive" addLabel="Add Executive" rows={deliveryExecutives} columns={[
    { key: 'name', label: 'Name', render: person },
    { key: 'phone', label: 'Phone' },
    { key: 'vehicle', label: 'Vehicle' },
    { key: 'delivered', label: 'Delivered' },
    { key: 'status', label: 'Status', tag: true },
  ]} />
);

export const Users = () => (
  <SimpleTable title="User" addLabel="Add User" rows={staff} columns={[
    { key: 'name', label: 'Name', render: person },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status', tag: true },
  ]} />
);

export function Payments() {
  const { orders } = useApp();
  return (
    <SimpleTable title="Payments" rows={orders} columns={[
      { key: 'id', label: 'Order', render: (r) => <b>#{r.id}</b> },
      { key: 'time', label: 'Time' },
      { key: 'method', label: 'Method' },
      { key: 'status', label: 'Status', tag: true },
      { key: 'total', label: 'Amount', right: true, render: (r) => <b>{money(r.total)}</b> },
    ]} />
  );
}

export function Invoices() {
  const { orders, notify } = useApp();
  return (
    <SimpleTable title="Invoice" rows={orders} columns={[
      { key: 'id', label: 'Invoice', render: (r) => <b>INV-{1000 + r.id}</b> },
      { key: 'type', label: 'Type' },
      { key: 'table', label: 'Table' },
      { key: 'status', label: 'Status', tag: true },
      { key: 'total', label: 'Amount', right: true, render: (r) => <b>{money(r.total)}</b> },
      { key: 'dl', label: '', right: true, render: (r) => <button className="icon-btn" onClick={() => notify(`INV-${1000 + r.id} downloaded`)}><Download size={15} /></button> },
    ]} />
  );
}

export function Testimonials() {
  return (
    <div>
      <PageHeader title="Testimonial" />
      <div className="res-grid">
        {testimonials.map((t) => (
          <div key={t.id} className="card pad">
            <div className="stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} fill={i < t.rating ? 'currentColor' : 'none'} />)}</div>
            <p className="quote">“{t.text}”</p>
            {person(t)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Reports() {
  const { orders } = useApp();
  const by = (k) => orders.reduce((m, o) => ({ ...m, [o[k]]: (m[o[k]] || 0) + o.total }), {});
  const blocks = [['Sales by Payment Method', by('method')], ['Sales by Order Type', by('type')]];
  return (
    <div>
      <PageHeader title="Reports" />
      <div className="dash-grid even">
        {blocks.map(([title, data]) => {
          const max = Math.max(...Object.values(data));
          return (
            <div key={title} className="card pad">
              <div className="card-head"><h3>{title}</h3></div>
              {Object.entries(data).map(([k, v]) => (
                <div key={k} className="hbar">
                  <span>{k}</span>
                  <div className="hbar-track"><div style={{ width: `${(v / max) * 100}%` }} /></div>
                  <b>{money(v)}</b>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Settings() {
  const { theme, setTheme, notify } = useApp();
  return (
    <div>
      <PageHeader title="Setting" />
      <div className="card pad settings">
        <label className="field">Restaurant Name<input className="input" defaultValue="RestoPOS Restaurant" /></label>
        <div className="row2">
          <label className="field">Currency<select className="select"><option>USD ($)</option><option>UZS (so'm)</option><option>EUR (€)</option></select></label>
          <label className="field">Tax (%)<input className="input" type="number" defaultValue={0} /></label>
        </div>
        <div className="field">Theme
          <div className="radio-row">
            {['light', 'dark'].map((t) => (
              <label key={t} className={`radio ${theme === t ? 'on' : ''}`}>
                <input type="radio" checked={theme === t} onChange={() => setTheme(t)} /> {t === 'light' ? 'Light Mode' : 'Dark Mode'}
              </label>
            ))}
          </div>
        </div>
        <div className="modal-foot" style={{ justifyContent: 'flex-end' }}>
          <button className="btn btn-orange" onClick={() => notify('Settings saved')}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}
