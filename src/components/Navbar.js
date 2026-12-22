import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Home,
  Bike,
  ShieldCheck,
  ClipboardCheck,
  Wrench,
  Landmark,
  Moon,
  Sun,
  LogOut,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/taxes', label: 'Impuestos', icon: Landmark },
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/maintenance', label: 'Mantenimiento', icon: Wrench },
  { to: '/motorcycles', label: 'Motos', icon: Bike },
  { to: '/technical-review', label: 'Revisión T-M', icon: ClipboardCheck },
  { to: '/soat', label: 'SOAT', icon: ShieldCheck },
];

const isActivePath = (pathname, to) => (
  to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
);

function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { session, logout } = useAuth();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const userEmail = session?.email || 'Sesión activa';
  const userInitial = userEmail.trim().charAt(0) || 'M';

  const renderNav = (onNavigate) => (
    <ul className="sidebar-nav">
      {links.map((link) => {
        const Icon = link.icon;
        const active = isActivePath(location.pathname, link.to);
        return (
          <li key={link.to}>
            <Link
              to={link.to}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={`nav-item ${active ? 'is-active' : ''}`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>{link.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const renderFooter = () => (
    <div className="sidebar-footer">
      <div className="sidebar-user">
        <span className="sidebar-avatar" aria-hidden="true">{userInitial}</span>
        <div className="sidebar-user-copy">
          <span className="sidebar-user-label">Sesión activa</span>
          <span className="sidebar-user-email" title={userEmail}>{userEmail}</span>
        </div>
      </div>
      <div className="sidebar-controls">
        <button type="button" onClick={toggleTheme} className="side-btn flex-1" aria-label="Cambiar tema">
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span>{isDark ? 'Claro' : 'Oscuro'}</span>
        </button>
        <button type="button" onClick={logout} className="side-btn side-btn--danger flex-1" aria-label="Cerrar sesión">
          <LogOut className="h-4 w-4" />
          <span>Salir</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sidebar" aria-label="Navegación principal">
        <Link to="/" className="sidebar-brand" aria-label="MotoLog, ir al inicio">
          <img src={`${process.env.PUBLIC_URL}/motolog-logo-dark.svg`} alt="MotoLog" />
        </Link>
        {renderNav()}
        {renderFooter()}
      </aside>

      <header className="mobile-bar">
        <Link to="/" className="mobile-brand" aria-label="MotoLog, ir al inicio">
          <img src={`${process.env.PUBLIC_URL}/motolog-logo-dark.svg`} alt="MotoLog" />
        </Link>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={open}
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {open ? (
        <>
          <div className="drawer-backdrop" onClick={() => setOpen(false)} />
          <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Menú de navegación">
            <div className="drawer-head">
              <img src={`${process.env.PUBLIC_URL}/motolog-logo-dark.svg`} alt="MotoLog" />
              <button type="button" onClick={() => setOpen(false)} className="drawer-close" aria-label="Cerrar menú">
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav(() => setOpen(false))}
            {renderFooter()}
          </div>
        </>
      ) : null}
    </>
  );
}

export default Navbar;
