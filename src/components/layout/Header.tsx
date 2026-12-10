import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, BarChart3, Database, Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isTestActive = location.pathname.startsWith('/test');

  const navLinks = [
    { to: '/', label: 'Главная', icon: BookOpen },
    { to: '/statistics', label: 'Статистика', icon: BarChart3 },
    { to: '/admin', label: 'Банк заданий', icon: Database },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E4E1DB] dark:border-slate-800 bg-[#FCFBF8]/90 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo / Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 font-semibold text-lg text-[#353535] dark:text-slate-100 group"
        >
          <div className="w-9 h-9 rounded-xl bg-medic-600 dark:bg-medic-500 text-white flex items-center justify-center font-serif text-lg font-bold shadow-sm group-hover:scale-105 transition-transform">
            ℞
          </div>
          <div className="flex flex-col">
            <span className="leading-tight font-bold tracking-tight text-[#353535] dark:text-slate-100">
              Lingua Latina
            </span>
            <span className="text-[11px] text-[#77746E] dark:text-slate-400 font-normal">
              Медицинский тренажёр
            </span>
          </div>
        </Link>

        {/* Desktop Nav - if not in active test */}
        {!isTestActive && (
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EEECE6] dark:bg-slate-800 text-medic-700 dark:text-medic-400'
                      : 'text-[#77746E] dark:text-slate-300 hover:bg-[#EEECE6] dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right side actions */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {!isTestActive && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Меню"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {!isTestActive && mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                  isActive
                    ? 'bg-medic-50 text-medic-700 dark:bg-medic-950/50 dark:text-medic-400'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};
