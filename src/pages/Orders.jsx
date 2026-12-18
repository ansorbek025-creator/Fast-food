import { Fragment, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { money } from '../data';

const statusClass = { Paid: 'green', Pending: 'orange', Due: 'red', Cancelled: 'gray' };
const STATUSES = ['Pending', 'Paid', 'Due', 'Cancelled'];

export default function Orders() {
  const { orders, updateOrderStatus } = useApp();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');

  const list = orders.filter(
    (o) => (status === 'All' || o.status === status) &&
      `#${o.id} ${o.table} ${o.type} ${o.customer || ''} ${o.phone || ''}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <PageHeader title="Orders" />
      <div className="card pad">
        <div className="filters">
          <label className="search grow">
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders, customer, phone" />
          </label>
          <div className="chips no-mb">
            {['All', ...STATUSES].map((s) => (
              <button key={s} className={`chip ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
                {s === 'All' ? 'Show All' : s}
                {s === 'Pending' && orders.some((o) => o.status === 'Pending') && (
                  <span className="count-dot">{orders.filter((o) => o.status === 'Pending').length}</span>
                )}
              </button>
            ))}
          </div>
        </div>
        <OrdersTable list={list} onStatus={updateOrderStatus} />
      </div>
    </div>
  );
}

export function OrdersTable({ list, onStatus }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr><th>Order</th><th>Time</th><th>Type</th><th>Table</th><th>Customer</th><th>Items</th><th>Method</th><th>Status</th><th className="right">Total</th></tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <Fragment key={o.id}>
              <tr className={o.fromClient && o.status === 'Pending' ? 'row-new' : ''}>
                <td><b>#{o.id}</b></td>
                <td className="muted">{o.time}</td>
                <td>{o.type}</td>
                <td>{o.table}</td>
                <td>
                  {o.fromClient ? (
                    <div className="cust">
                      <b>{o.customer || 'Client'}</b>
                      {o.phone && <span className="muted small">{o.phone}</span>}
                    </div>
                  ) : <span className="muted">POS</span>}
                </td>
                <td>
                  {o.lines?.length ? (
                    <button className="link items-btn" onClick={() => setOpen(open === o.id ? null : o.id)}>
                      {o.items} <ChevronDown size={13} className={`chev ${open === o.id ? 'up' : ''}`} />
                    </button>
                  ) : o.items}
                </td>
                <td>{o.method}</td>
                <td>
                  {onStatus ? (
                    <select className={`status-select ${statusClass[o.status] || 'gray'}`} value={o.status} onChange={(e) => onStatus(o.id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  ) : <span className={`tag ${statusClass[o.status] || 'gray'}`}>{o.status}</span>}
                </td>
                <td className="right"><b>{money(o.total)}</b></td>
              </tr>
              {open === o.id && (
                <tr className="row-detail">
                  <td colSpan={9}>
                    <div className="detail">
                      <div className="detail-lines">
                        {o.lines.map((l, i) => (
                          <div key={i}><span>{l.qty} × {l.name}</span><b>{money(l.price * l.qty)}</b></div>
                        ))}
                      </div>
                      {(o.address || o.note) && (
                        <div className="detail-meta">
                          {o.address && <div><span className="muted">Address:</span> {o.address}</div>}
                          {o.note && <div><span className="muted">Note:</span> {o.note}</div>}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
          {!list.length && <tr><td colSpan={9} className="empty small">No orders</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
