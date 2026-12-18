import { useNavigate } from 'react-router-dom';
import { CalendarCheck, ClipboardList, DollarSign, TrendingUp, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import FoodImg from '../components/FoodImg';
import { useApp } from '../context/AppContext';
import { money } from '../data';
import { OrdersTable } from './Orders';

const week = [
  { d: 'Mon', v: 820 }, { d: 'Tue', v: 940 }, { d: 'Wed', v: 760 }, { d: 'Thu', v: 1120 },
  { d: 'Fri', v: 1480 }, { d: 'Sat', v: 1720 }, { d: 'Sun', v: 1310 },
];

export default function Dashboard() {
  const { orders, products, reservations } = useApp();
  const navigate = useNavigate();
  const revenue = orders.filter((o) => o.status === 'Paid').reduce((s, o) => s + o.total, 0);
  const max = Math.max(...week.map((w) => w.v));

  const stats = [
    { label: "Today's Revenue", value: money(revenue), icon: DollarSign, tone: 'orange', delta: '+12.4%' },
    { label: 'Total Orders', value: orders.length, icon: ClipboardList, tone: 'blue', delta: '+8.1%' },
    { label: 'Reservations', value: reservations.length, icon: CalendarCheck, tone: 'green', delta: '+3.2%' },
    { label: 'Customers', value: 128, icon: Users, tone: 'purple', delta: '+5.0%' },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" crumb="Overview">
        <button className="btn btn-orange" onClick={() => navigate('/pos')}>Open POS</button>
      </PageHeader>

      <div className="stat-grid">
        {stats.map(({ label, value, icon: Icon, tone, delta }) => (
          <div key={label} className="card pad stat">
            <div className={`stat-icon ${tone}`}><Icon size={18} /></div>
            <div className="muted small">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-delta"><TrendingUp size={12} /> {delta} <span className="muted">vs last week</span></div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="card pad">
          <div className="card-head"><h3>Weekly Sales</h3><span className="muted small">Last 7 days</span></div>
          <div className="bars">
            {week.map((w) => (
              <div key={w.d} className="bar-col">
                <div className="bar-val">${w.v}</div>
                <div className="bar" style={{ height: `${(w.v / max) * 100}%` }} />
                <div className="muted small">{w.d}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card pad">
          <div className="card-head"><h3>Top Selling</h3></div>
          {products.slice(0, 5).map((p, i) => (
            <div key={p.id} className="top-row">
              <div className="menu-thumb sm"><FoodImg name={p.name} emoji={p.emoji} /></div>
              <div className="grow">
                <div className="menu-name">{p.name}</div>
                <div className="muted small">{120 - i * 17} sold</div>
              </div>
              <b>{money(p.price)}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="card pad" style={{ marginTop: 16 }}>
        <div className="card-head"><h3>Recent Orders</h3><button className="link" onClick={() => navigate('/orders')}>View all</button></div>
        <OrdersTable list={orders.slice(0, 6)} />
      </div>
    </div>
  );
}
