import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Home, Bike, ShieldCheck, ClipboardCheck, Wrench, Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

const links = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/motorcycles', label: 'Mis Motos', icon: Bike },
  { to: '/soat', label: 'SOAT', icon: ShieldCheck },
  { to: '/technical-review', label: 'Revisión T-M', icon: ClipboardCheck },
  { to: '/maintenance', label: 'Mantenimiento', icon: Wrench },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  return (
    <nav className="sticky top-0 z-40 px-4 pt-4">
      <div className="container mx-auto">
        <div className="glass-panel flex items-center justify-between gap-4 px-4 py-3 md:px-5">
          <Link to="/" className="flex items-center gap-3 shrink-0 transition-transform hover:scale-[1.01]">
            <div className="rounded-2xl bg-slate-900 px-3 py-2 shadow-sm">
              <img
                src={`${process.env.PUBLIC_URL}/motolog-logo-dark.svg`}
                alt="MotoLog"
                className="h-7"
              />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">MotoLog</p>
              <p className="text-xs text-slate-500">Control total de tu moto</p>
            </div>
          </Link>

          <div className="flex items-center gap-2 lg:gap-3">
            <button
              onClick={toggleTheme}
              className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Cambiar tema"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              onClick={() => setOpen(!open)}
              className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          <ul className="hidden items-center gap-1 lg:flex">
            {links.map(link => {
              const Icon = link.icon;
              const active = location.pathname === link.to;

              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`nav-link whitespace-nowrap ${active ? 'nav-link-active' : ''}`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {open && (
          <div className="glass-panel mt-3 overflow-hidden px-3 py-3 lg:hidden">
            <ul className="flex flex-col gap-1">
              {links.map(link => {
                const Icon = link.icon;
                const active = location.pathname === link.to;

                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className={`nav-link flex w-full ${active ? 'nav-link-active' : ''}`}
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
