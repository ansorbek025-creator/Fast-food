import { useState } from 'react';
import { Banknote, Clock, CreditCard, QrCode, Delete, Wallet } from 'lucide-react';
import { money } from '../data';

const methods = [
  { key: 'Cash', icon: Banknote },
  { key: 'Card', icon: CreditCard },
  { key: 'UPI', icon: QrCode },
  { key: 'DUE', icon: Clock },
];

export default function PaymentModal({ orderNo, total, onClose, onComplete }) {
  const [mode, setMode] = useState('full');
  const [method, setMethod] = useState('Cash');
  const [amount, setAmount] = useState(String(Math.round(total * 100) / 100));
  const [splitWays, setSplitWays] = useState(2);

  const paid = method === 'DUE' ? 0 : Number(amount) || 0;
  const due = Math.max(0, total - paid);
  const change = Math.max(0, paid - total);

  const press = (k) => {
    if (k === 'x') return setAmount((a) => a.slice(0, -1));
    if (k === '.' && amount.includes('.')) return;
    setAmount((a) => (a === '0' && k !== '.' ? k : a + k));
  };

  const quick = [50, 65, 75, 85];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'x'];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title"><Wallet size={20} /> Collect Payment</div>
          <div className="modal-order">
            <span>Order #{orderNo}</span>
            <strong>{money(total)}</strong>
          </div>
        </div>

        <div className="seg">
          <button className={mode === 'full' ? 'btn btn-orange' : 'btn btn-dark'} onClick={() => setMode('full')}>Full Payment</button>
          <button className={mode === 'split' ? 'btn btn-orange' : 'btn btn-dark'} onClick={() => setMode('split')}>Split Bill</button>
        </div>

        <div className="methods">
          {methods.map(({ key, icon: Icon }) => (
            <button key={key} className={`method ${method === key ? 'active' : ''}`} onClick={() => setMethod(key)}>
              <Icon size={18} strokeWidth={1.7} />
              <span>{key}</span>
            </button>
          ))}
        </div>

        {mode === 'split' && (
          <div className="split-row">
            <span>Split between</span>
            <div className="qty">
              <button onClick={() => setSplitWays((n) => Math.max(2, n - 1))}>−</button>
              <span>{splitWays}</span>
              <button onClick={() => setSplitWays((n) => n + 1)}>+</button>
            </div>
            <strong>{money(total / splitWays)} each</strong>
          </div>
        )}

        <div className="amount-display">{amount || '0'}</div>

        <div className="pay-lines">
          <div><span>Total Bill</span><span>{money(total)}</span></div>
          <div><span>Amount Paid</span><span>{money(paid)}</span></div>
          {change > 0 && <div><span>Change</span><span className="text-green">{money(change)}</span></div>}
          <div className="text-red"><span>Due Amount</span><span>{money(due)}</span></div>
        </div>

        <div className="quick">
          {quick.map((q) => <button key={q} onClick={() => setAmount(String(q))}>{q}$</button>)}
        </div>

        <div className="keypad">
          {keys.map((k) => (
            <button key={k} onClick={() => press(k)}>{k === 'x' ? <Delete size={16} /> : k}</button>
          ))}
        </div>

        <div className="modal-foot">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-orange" onClick={() => onComplete(method, due > 0 ? 'Due' : 'Paid')}>Complete Payment</button>
        </div>
      </div>
    </div>
  );
}
