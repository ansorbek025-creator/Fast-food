import { useEffect, useRef } from 'react';
import { Eye, Menu, Moon, Search, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { initials } from './Sidebar';

const statusText = {
  loading: ['Loading…', 'gray'],
  supabase: ['Supabase connected', 'green'],
  local: ['Demo data', 'gray'],
  error: ['Database not ready', 'red'],
};

export default function Topbar({ onMenu }) {
  const { theme, setTheme, dbStatus, dbError } = useApp();
  const { profile } = useAuth();
  const [label, tone] = statusText[dbStatus];
  const ref = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="topbar">
      <button className="icon-btn burger" onClick={onMenu}><Menu size={20} /></button>
      <label className="search top-search">
        <Search size={15} />
        <input ref={ref} placeholder="Search" />
        <kbd>Ctrl K</kbd>
      </label>
      <div className="topbar-right">
        <span className={`tag ${tone} db-pill`} title={dbError || label}><i /> {label}</span>
        <Link to="/menu-view" className="btn btn-outline sm" title="Mijozlar nimani ko'rishini ko'rish">
          <Eye size={14} /> <span className="hide-sm">Client view</span>
        </Link>
        <button
          className="icon-btn"
          title="Toggle theme"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="avatar sm" title={profile?.email}>{initials(profile?.name || 'Saiful Talukdar')}</div>
      </div>
    </header>
  );
}
