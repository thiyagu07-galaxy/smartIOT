import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Cpu, Database, BarChart3, TrendingUp,
  BellRing, User, LogOut, Sun, Moon, Menu, X, ChevronRight, ShieldCheck, Home
} from 'lucide-react';
import { userService } from '../services/api';

const AdminLayout = () => {
  const { user, logout, darkMode, toggleDarkMode } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/system/login'); return; }
    const savedUser = localStorage.getItem('user');
    if (savedUser && JSON.parse(savedUser).role !== 'ADMIN') { navigate('/login'); return; }

    const fetch = async () => {
      try {
        const res = await userService.getAdminStats();
        if (res?.success) setAlertCount(res.data.activeAlerts || 0);
      } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 10000);
    return () => clearInterval(interval);
  }, [navigate]);

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Manage Users', path: '/admin/users', icon: Users },
    { name: 'Manage Devices', path: '/admin/devices', icon: Cpu },
    { name: 'Energy Logs', path: '/admin/logs', icon: Database },
    { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
    { name: 'Analytics', path: '/admin/analytics', icon: TrendingUp },
    { name: 'Alerts', path: '/admin/alerts', icon: BellRing, badge: alertCount },
    { name: 'Profile', path: '/admin/profile', icon: User },
  ];

  const pageTitle = location.pathname.split('/').pop()?.replace(/-/g, ' ') || 'Dashboard';

  return (
    <div className="min-h-screen flex transition-colors duration-300 dark:bg-dark-950 bg-slate-50 text-slate-800 dark:text-dark-100">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 z-50 flex flex-col border-r border-slate-200/50 dark:border-dark-800/50 glass-panel transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200/50 dark:border-dark-800/50">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl text-white shadow-sm">
              <ShieldCheck size={18} />
            </div>
            <div>
              <span className="font-black text-sm tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">EnerVision</span>
              <span className="text-[9px] font-bold text-slate-400 dark:text-dark-500 block -mt-0.5 tracking-widest uppercase">System Console</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-850 md:hidden">
            <X size={16} />
          </button>
        </div>

        <div className="p-4 border-b border-slate-200/30 dark:border-dark-800/30">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-100/60 dark:bg-dark-900/60">
            <div className="w-9 h-9 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black text-base">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-sm truncate">{user?.name || 'Admin'}</h4>
              <span className="text-[10px] text-slate-400 dark:text-dark-500 truncate block">System Administrator</span>
            </div>
          </div>
        </div>

        <nav className="flex-grow p-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'hover:bg-slate-100 dark:hover:bg-dark-900 text-slate-600 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={17} className={`transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 dark:text-dark-500 group-hover:text-blue-600'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && item.badge > 0 ? (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-blue-600' : 'bg-red-500 text-white animate-pulse'}`}>
                    {item.badge}
                  </span>
                ) : (
                  <ChevronRight size={13} className={`opacity-0 group-hover:opacity-60 transition-opacity ${isActive ? 'text-white' : ''}`} />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200/50 dark:border-dark-800/50">
          <button
            onClick={() => { logout(); navigate('/system/login'); }}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50/60 dark:hover:bg-red-950/20 rounded-xl transition-colors group"
          >
            <LogOut size={17} className="group-hover:translate-x-0.5 transition-transform" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-200/50 dark:border-dark-800/50 glass-panel sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-900 md:hidden">
              <Menu size={20} />
            </button>
            <h2 className="font-bold text-base capitalize hidden md:block">{pageTitle}</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-all"
            >
              <Home size={14} />
              <span>Home</span>
            </Link>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
              <span>System Console</span>
            </div>
            <button onClick={toggleDarkMode} className="p-2 rounded-xl text-slate-500 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-900/80 transition-colors">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>
        <main className="flex-grow p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
