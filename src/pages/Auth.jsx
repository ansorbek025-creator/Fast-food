import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Moon, Sun, UserPlus, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

import Logo from '../components/Logo';

function AuthShell({ icon: TitleIcon, title, subtitle, children }) {
  const { theme, setTheme } = useApp();
  return (
    <div className="auth-page">
      <div className="auth-side">
        <Logo size={44} light tagline="Restaurant management" />
        <div className="auth-side-body">
          <h2>Restoraningizni bitta joydan boshqaring</h2>
          <p>POS, stollar, menyu, bronlar va to'lovlar — hammasi tez va qulay.</p>
          <div className="auth-food">
            {['/food/plov.jpg', '/food/hamburger.jpg', '/food/pizza-margherita.jpg', '/food/samsa-food.jpg'].map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        </div>
        <div className="auth-side-foot">© {new Date().getFullYear()} RestoPOS</div>
      </div>

      <div className="auth-main">
        <button className="icon-btn auth-theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="auth-card">
          <div className="auth-mobile-brand"><Logo size={38} tagline="Restaurant management" /></div>
          {TitleIcon && <span className="auth-title-icon"><TitleIcon size={22} strokeWidth={2} /></span>}
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, type = 'text', ...props }) {
  const [show, setShow] = useState(false);
  const isPass = type === 'password';
  return (
    <label className="search auth-input">
      <Icon size={16} />
      <input type={isPass && show ? 'text' : type} {...props} />
      {isPass && (
        <button type="button" className="eye" onClick={() => setShow((s) => !s)} tabIndex={-1}>
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </label>
  );
}

export function Login() {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Xush kelibsiz" subtitle="Hisobingizga kirish uchun login va parolni kiriting">
      <form className="auth-form" onSubmit={submit}>
        <div className="field">Login
          <Field icon={UserRound} required autoComplete="username" autoCapitalize="none" placeholder="Login yoki email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">Parol
          <Field icon={Lock} type="password" required autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <div className="auth-error">{error}</div>}
        <button className="btn btn-orange auth-submit" disabled={busy}>{busy ? 'Kirilmoqda…' : 'Kirish'}</button>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { signUp, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
    if (form.password !== form.confirm) return setError('Parollar bir xil emas');
    setBusy(true);
    try {
      await signUp(form.name.trim(), form.email.trim(), form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell icon={UserPlus} title="Ro'yxatdan o'tish" subtitle="Yangi hisob yarating — bir daqiqa ham ketmaydi">
      <form className="auth-form" onSubmit={submit}>
        <div className="field">To'liq ism
          <Field icon={UserRound} required autoComplete="name" placeholder="Ism Familiya" value={form.name} onChange={set('name')} />
        </div>
        <div className="field">Email
          <Field icon={Mail} type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
        </div>
        <div className="row2">
          <div className="field">Parol
            <Field icon={Lock} type="password" required autoComplete="new-password" placeholder="Kamida 6 belgi" value={form.password} onChange={set('password')} />
          </div>
          <div className="field">Parolni tasdiqlang
            <Field icon={Lock} type="password" required autoComplete="new-password" placeholder="Qayta kiriting" value={form.confirm} onChange={set('confirm')} />
          </div>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <button className="btn btn-orange auth-submit" disabled={busy}>{busy ? 'Yaratilmoqda…' : "Ro'yxatdan o'tish"}</button>
      </form>
      <div className="auth-switch">Hisobingiz bormi? <Link to="/login">Kirish</Link></div>
    </AuthShell>
  );
}
