import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBasket, UtensilsCrossed,
  CreditCard, UserRound, FileText, BarChart3, Settings,
  LogIn, LogOut, ChevronDown, X, ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('') || 'U';

const sections = [
  {
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/pos', label: 'Pos', icon: ShoppingBasket },
      { to: '/menu', label: 'Menu', icon: UtensilsCrossed },
    ],
  },
  {
    title: 'Offering',
    items: [
      { to: '/payments', label: 'Payments', icon: CreditCard, badge: 'New' },
      { to: '/customers', label: 'Customer', icon: UserRound },
      { to: '/invoice', label: 'Invoice', icon: FileText },
    ],
  },
  {
    title: 'Back Office',
    items: [
      { to: '/reports', label: 'Reports', icon: BarChart3 },
      { to: '/settings', label: 'Setting', icon: Settings },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState(pathname.startsWith('/tables'));
  const { profile, user, signOut, enabled, isSuper, restaurant } = useAuth();
  const navSections = isSuper
    ? [{ title: 'Super Admin', items: [{ to: '/super', label: 'Oshxonalar', icon: ShieldCheck }] }, ...sections]
    : sections;
  const navigate = useNavigate();
  const name = profile?.name || 'Saiful Talukdar';

  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <Logo size={30} />
          <button className="icon-btn sidebar-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="profile">
          <div className="avatar">{initials(name)}</div>
          <div style={{ minWidth: 0 }}>
            <div className="profile-name ellipsis">{name}</div>
            <div className="profile-role ellipsis">{restaurant?.name && restaurant.id !== 1 ? restaurant.name : profile?.email || 'Product Designer'}</div>
          </div>
        </div>

        <nav className="nav">
          {navSections.map((sec, si) => (
            <div key={si} className="nav-section">
              {sec.title && <div className="nav-title">{sec.title}</div>}
              {sec.items.map((item) => {
                const Icon = item.icon;
                if (item.children) {
                  const active = pathname.startsWith(item.to);
                  return (
                    <div key={item.to}>
                      <button
                        className={`nav-link ${active ? 'active' : ''}`}
                        onClick={() => setExpanded((e) => !e)}
                      >
                        <Icon size={17} strokeWidth={1.8} />
                        <span>{item.label}</span>
                        <ChevronDown size={15} className={`chev ${expanded ? 'up' : ''}`} />
                      </button>
                      {expanded && (
                        <div className="subnav">
                          {item.children.map((c) => (
                            <NavLink key={c.label} to={c.to} end onClick={onClose}
                              className={({ isActive }) => `subnav-link ${isActive ? 'active' : ''}`}>
                              <span className="dot" />{c.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <NavLink key={item.to} to={item.to} onClick={onClose}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{item.label}</span>
                    {item.badge && <span className="badge-new">{item.badge}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user ? (
            <button className="nav-link" onClick={async () => { await signOut(); navigate('/login'); }}>
              <LogOut size={17} strokeWidth={1.8} /><span>Logout</span>
            </button>
          ) : (
            <button className="nav-link" onClick={() => enabled && navigate('/login')}>
              <LogIn size={17} strokeWidth={1.8} /><span>Login</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
