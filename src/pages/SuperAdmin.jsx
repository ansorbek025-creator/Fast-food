import { useEffect, useState } from 'react';
import { KeyRound, Lock, Plus, RefreshCw, Store, UserRound } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { money } from '../data';

const showLogin = (email = '') => email.replace('@restopos.local', '');
const empty = { name: '', admin: '', login: '', password: '' };

// Faqat super admin: yangi oshxona (o'z login/paroli bilan, menyusi bo'sh) yaratish
export default function SuperAdmin() {
  const { notify } = useApp();
  const [list, setList] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const load = async () => {
    const { data, error: e } = await supabase.rpc('list_restaurants');
    if (e) { setList([]); setError(e.message.includes('list_restaurants') ? 'Avval supabase/multi_restaurant.sql faylini ishga tushiring' : e.message); return; }
    setList(data);
  };
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.login.trim()) return setError('Oshxona nomi va loginni kiriting');
    if (form.password.length < 6) return setError("Parol kamida 6 ta belgidan iborat bo'lsin");
    setBusy(true);
    const { error: err } = await supabase.rpc('create_restaurant', {
      p_name: form.name, p_admin_name: form.admin, p_login: form.login, p_password: form.password,
    });
    setBusy(false);
    if (err) return setError(err.message);
    notify(`"${form.name}" yaratildi. Login: ${showLogin(form.login.trim().toLowerCase())}`);
    setForm(empty);
    load();
  };

  const toggle = async (r) => {
    const { error: err } = await supabase.rpc('set_restaurant_active', { p_id: r.id, p_active: !r.active });
    if (err) return notify(`Xatolik: ${err.message}`);
    notify(r.active ? `"${r.name}" bloklandi` : `"${r.name}" ochildi`);
    load();
  };

  const resetPass = async (r) => {
    const p = window.prompt(`"${r.name}" admini uchun yangi parol (kamida 6 belgi):`);
    if (!p) return;
    const { error: err } = await supabase.rpc('reset_restaurant_password', { p_id: r.id, p_password: p });
    notify(err ? `Xatolik: ${err.message}` : 'Parol yangilandi');
  };

  return (
    <div>
      <PageHeader title="Super Admin" crumb="Oshxonalar">
        <button className="btn btn-outline" onClick={load}><RefreshCw size={15} /> Yangilash</button>
      </PageHeader>

      <div className="super-grid">
        <form className="card pad super-form" onSubmit={create}>
          <h3 className="section-h"><Plus size={17} /> Yangi oshxona</h3>
          <p className="muted small">Oshxona menyusi bo'sh holda yaratiladi. Egasi o'z login va paroli bilan kirib, taomlarini o'zi qo'shadi.</p>
          <label className="field">Oshxona nomi
            <span className="search"><Store size={15} /><input value={form.name} onChange={set('name')} placeholder="Masalan: Milliy Taomlar" /></span>
          </label>
          <label className="field">Egasining ismi
            <span className="search"><UserRound size={15} /><input value={form.admin} onChange={set('admin')} placeholder="Ism Familiya" /></span>
          </label>
          <div className="row2">
            <label className="field">Login
              <span className="search"><KeyRound size={15} /><input value={form.login} onChange={set('login')} placeholder="milliy1" autoCapitalize="none" autoComplete="off" /></span>
            </label>
            <label className="field">Parol
              <span className="search"><Lock size={15} /><input value={form.password} onChange={set('password')} placeholder="Kamida 6 belgi" autoComplete="new-password" /></span>
            </label>
          </div>
          {error && <div className="auth-error">{error}</div>}
          <button className="btn btn-orange" disabled={busy}>{busy ? 'Yaratilmoqda…' : 'Oshxona yaratish'}</button>
        </form>

        <div className="card pad">
          <h3 className="section-h"><Store size={17} /> Oshxonalar {list && <span className="pill-muted">{list.length}</span>}</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>Nomi</th><th>Login</th><th className="right">Taomlar</th><th className="right">Buyurtmalar</th><th className="right">Daromad</th><th>Holat</th><th /></tr>
              </thead>
              <tbody>
                {list === null && <tr><td colSpan={8} className="empty small">Yuklanmoqda…</td></tr>}
                {list?.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td><b>{r.name}</b></td>
                    <td>{r.admin_login ? showLogin(r.admin_login) : <span className="muted">siz</span>}</td>
                    <td className="right">{r.menu_count}</td>
                    <td className="right">{r.orders_count}</td>
                    <td className="right"><b>{money(Number(r.revenue))}</b></td>
                    <td>
                      {r.id === 1
                        ? <span className="tag green">Asosiy</span>
                        : <button className={`tag ${r.active ? 'green' : 'red'} tag-btn`} onClick={() => toggle(r)} title="Bosib o'zgartiring">
                            {r.active ? 'Faol' : 'Bloklangan'}
                          </button>}
                    </td>
                    <td className="right">
                      {r.id !== 1 && <button className="btn btn-outline sm" onClick={() => resetPass(r)}><KeyRound size={13} /> Parol</button>}
                    </td>
                  </tr>
                ))}
                {list?.length === 0 && <tr><td colSpan={8} className="empty small">Oshxonalar yo'q</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
