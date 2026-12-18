import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, QrCode, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { areas } from '../data';

const statusLabel = { available: 'Available', occupied: 'Occupied', reserved: 'Reserved' };

export default function Tables({ view = 'tables' }) {
  const [area, setArea] = useState('All');
  const { setTable, setDining, notify, tables, addTable: addTableDb } = useApp();
  const navigate = useNavigate();

  const shown = area === 'All' ? areas : [area];

  const openTable = (t) => {
    setTable(t.name);
    setDining('Dine In');
    navigate('/pos');
  };

  const addTable = () => addTableDb(area === 'All' ? areas[0] : area);

  const title = view === 'areas' ? 'Areas' : view === 'qr' ? 'QR Codes' : 'Tables';

  return (
    <div>
      <PageHeader title={title} crumb={title}>
        <button className="btn btn-orange" onClick={addTable}><Plus size={16} /> Add Table</button>
      </PageHeader>

      <div className="card pad">
        <div className="chips">
          {['All', ...areas].map((a) => (
            <button key={a} className={`chip ${area === a ? 'active' : ''}`} onClick={() => setArea(a)}>
              {a === 'All' ? 'Show All' : a}
            </button>
          ))}
          <div className="legend">
            <span><i className="lg available" /> Available</span>
            <span><i className="lg occupied" /> Occupied</span>
            <span><i className="lg reserved" /> Reserved</span>
          </div>
        </div>

        {view === 'areas' ? (
          <div className="area-grid">
            {areas.map((a) => {
              const ts = tables.filter((t) => t.area === a);
              return (
                <div key={a} className="area-card">
                  <h3>{a}</h3>
                  <div className="muted">{ts.length} Tables · {ts.reduce((s, t) => s + t.seats, 0)} Seats</div>
                  <div className="area-bar">
                    <span style={{ width: `${(ts.filter((t) => t.status !== 'available').length / ts.length) * 100}%` }} />
                  </div>
                  <div className="muted small">{ts.filter((t) => t.status === 'available').length} available now</div>
                </div>
              );
            })}
          </div>
        ) : (
          shown.map((a) => {
            const ts = tables.filter((t) => t.area === a);
            return (
              <div key={a} className="area-block">
                <div className="area-head"><h3>{a}</h3><span className="pill-muted">{ts.length} Table</span></div>
                <div className="table-grid">
                  {ts.map((t) => (
                    <button key={t.id} className={`table-card ${t.status}`} onClick={() => (view === 'qr' ? notify(`QR for ${t.name} downloaded`) : openTable(t))}>
                      <div className="tc-top">
                        <b>{t.name}</b>
                        {view === 'qr' ? <QrCode size={16} /> : <span className={`status-dot ${t.status}`} />}
                      </div>
                      {view === 'qr' ? (
                        <div className="qr-box"><QrCode size={64} strokeWidth={1.2} /></div>
                      ) : (
                        <>
                          <div className="muted small"><Users size={12} /> {t.seats} Seat(s)</div>
                          <div className={`tc-status ${t.status}`}>{statusLabel[t.status]}</div>
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
