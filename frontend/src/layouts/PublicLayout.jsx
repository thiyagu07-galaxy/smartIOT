import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Zap, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Features', path: '/features' },
  
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

const PublicLayout = () => {
  const { user, logout, darkMode, toggleDarkMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 dark:bg-dark-950 dark:text-dark-100 bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-50 glass-panel border-b border-slate-200/50 dark:border-dark-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="p-1.5 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl text-white shadow-md shadow-green-500/20">
                <Zap size={20} />
              </div>
              <div>
                <span className="text-lg font-black tracking-tight bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">EnerVision</span>
                <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 block -mt-1 tracking-widest uppercase">AI Platform</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(({ label, path }) => (
                <Link
                  key={path}
                  to={path}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    location.pathname === path
                      ? 'text-green-600 dark:text-green-400 bg-green-500/10'
                      : 'hover:text-green-500 hover:bg-slate-100 dark:hover:bg-dark-800/60'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-xl text-slate-500 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800/80 transition-colors"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {user ? (
                <div className="hidden md:flex items-center gap-2">
                  <button
                    onClick={() => navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard')}
                    className="flex items-center gap-2 text-sm font-semibold text-white bg-green-500 hover:bg-green-600 px-4 py-2 rounded-xl transition-all shadow-md shadow-green-500/20"
                  >
                    <LayoutDashboard size={15} />
                    <span>Dashboard</span>
                  </button>
                  <button
                    onClick={() => { logout(); navigate('/'); }}
                    className="p-2 text-slate-500 hover:text-red-500 transition-colors rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link to="/login" className="text-sm font-semibold px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800/80 rounded-xl transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="text-sm font-semibold px-4 py-2 text-white bg-green-500 hover:bg-green-600 rounded-xl transition-colors shadow-md shadow-green-500/20">
                    Get Started
                  </Link>
                </div>
              )}

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-2 rounded-xl text-slate-500 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800/80 transition-colors md:hidden"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200/50 dark:border-dark-800/50 px-4 py-4 space-y-1">
            {NAV_LINKS.map(({ label, path }) => (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-dark-800 hover:text-green-500 transition-colors"
              >
                {label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-200/30 dark:border-dark-800/30 flex flex-col gap-2">
              {user ? (
                <>
                  <button
                    onClick={() => { navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard'); setMobileOpen(false); }}
                    className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors text-center"
                  >
                    Go to Dashboard
                  </button>
                  <button
                    onClick={() => { logout(); navigate('/'); setMobileOpen(false); }}
                    className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-center"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-center hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors">Sign In</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-center text-white bg-green-500 hover:bg-green-600 transition-colors">Get Started Free</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-slate-100 dark:bg-dark-900 border-t border-slate-200/50 dark:border-dark-800/50 py-6 transition-colors">
  <div className="max-w-7xl mx-auto px-4">
    <div className="text-center text-xs text-slate-400 dark:text-dark-600">
      © {new Date().getFullYear()} EnerVision AI. All rights reserved. ·
      Monitor · Analyze · Optimize · Save Energy
    </div>
  </div>
</footer>
    </div>
  );
};

export default PublicLayout;
