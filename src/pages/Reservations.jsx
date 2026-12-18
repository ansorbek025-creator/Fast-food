import { useState } from 'react';
import { CalendarDays, Mail, Phone, Plus, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';

const statusClass = { Pending: 'orange', Confirmed: 'green', Cancelled: 'red' };

export default function Reservations() {
  const { reservations: list, tables, updateReservation: update } = useApp();
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? list : list.filter((r) => r.status === filter);

  return (
    <div>
      <PageHeader title="Reservations">
        <button className="btn btn-orange"><Plus size={16} /> New Reservation</button>
      </PageHeader>
      <div className="chips" style={{ marginBottom: 16 }}>
        {['All', 'Pending', 'Confirmed', 'Cancelled'].map((s) => (
          <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{s === 'All' ? 'Show All' : s}</button>
        ))}
      </div>
      <div className="res-grid">
        {shown.map((r) => (
          <div key={r.id} className="card pad res-card">
            <div className="res-top">
              <div className="res-date"><CalendarDays size={14} /> {r.date}</div>
              <span className={`tag ${statusClass[r.status]}`}>{r.status.toUpperCase()}</span>
            </div>
            <div className="res-name">{r.name}</div>
            <div className="muted small"><Mail size={12} /> {r.email}</div>
            <div className="muted small"><Phone size={12} /> {r.phone}</div>
            <div className="muted small"><Users size={12} /> {r.guests} Guests</div>
            <div className="row2" style={{ marginTop: 12 }}>
              <select className="select" value={r.table} onChange={(e) => update(r.id, { table: e.target.value })}>
                <option value="">Assign Table</option>
                {tables.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
              <select className="select" value={r.status} onChange={(e) => update(r.id, { status: e.target.value })}>
                <option>Pending</option>
                <option>Confirmed</option>
                <option>Cancelled</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
