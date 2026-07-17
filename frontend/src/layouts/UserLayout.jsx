import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Cpu, Activity, BarChart3, BellRing, User,
  Settings, LogOut, Sun, Moon, Menu, X, ChevronRight, Zap,
  Bell, Check, Trash2, Inbox
} from 'lucide-react';
import { userService, notificationService, alertService } from '../services/api';

const UserLayout = () => {
  const { user, logout, darkMode, toggleDarkMode } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [bellDropdownOpen, setBellDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const fetchStatsAndUnread = async () => {
    try {
      const statsRes = await userService.getUserStats();
      if (statsRes?.success) setAlertCount(statsRes.data.activeAlerts || 0);

      const unreadRes = await notificationService.getUnreadCount();
      if (unreadRes?.success) setUnreadCount(unreadRes.data || 0);
    } catch {}
  };

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }
    fetchStatsAndUnread();
    const interval = setInterval(fetchStatsAndUnread, 10000);
    return () => clearInterval(interval);
  }, [navigate]);

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getNotifications();
      if (res?.success) setNotifications(res.data || []);
    } catch {}
  };

  useEffect(() => {
    if (bellDropdownOpen) {
      fetchNotifications();
    }
  }, [bellDropdownOpen]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.notification-bell-container')) {
        setBellDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchStatsAndUnread();
      fetchNotifications();
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchStatsAndUnread();
      fetchNotifications();
    } catch {}
  };

  const handleDeleteNotification = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      fetchStatsAndUnread();
      fetchNotifications();
    } catch {}
  };

  const handleResolveAlert = async (alertId, notificationId) => {
    try {
      const res = await alertService.resolveAlert(alertId);
      if (res.success) {
        if (notificationId) {
          await notificationService.markAsRead(notificationId);
        }
        fetchStatsAndUnread();
        fetchNotifications();
      }
    } catch (err) {
      alert(err.message || 'Failed to resolve alert');
    }
  };

  const menuItems = [
    { name: 'Dashboard', path: '/user/dashboard', icon: LayoutDashboard },
    { name: 'My Devices', path: '/user/devices', icon: Cpu },
    { name: 'Live Monitoring', path: '/user/live', icon: Activity },
    { name: 'Reports', path: '/user/reports', icon: BarChart3 },
    { name: 'Alerts', path: '/user/alerts', icon: BellRing, badge: alertCount },
    { name: 'Profile', path: '/user/profile', icon: User },
    { name: 'Settings', path: '/user/settings', icon: Settings },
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
            <div className="p-1.5 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl text-white shadow-sm">
              <Zap size={18} />
            </div>
            <div>
              <span className="font-black text-sm tracking-tight bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">EnerVision</span>
              <span className="text-[9px] font-bold text-slate-400 dark:text-dark-500 block -mt-0.5 tracking-widest uppercase">AI Platform</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-850 md:hidden">
            <X size={16} />
          </button>
        </div>

        <div className="p-4 border-b border-slate-200/30 dark:border-dark-800/30">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-100/60 dark:bg-dark-900/60">
            <div className="w-9 h-9 rounded-xl bg-green-500/15 text-green-600 dark:text-green-400 flex items-center justify-center font-black text-base">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-sm truncate">{user?.name || 'User'}</h4>
              <span className="text-[10px] text-slate-400 dark:text-dark-500 truncate block">Energy Dashboard</span>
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
                    ? 'bg-green-500 text-white shadow-md shadow-green-500/20'
                    : 'hover:bg-slate-100 dark:hover:bg-dark-900 text-slate-600 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={17} className={`transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 dark:text-dark-500 group-hover:text-green-500'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && item.badge > 0 ? (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-green-600' : 'bg-red-500 text-white animate-pulse'}`}>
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
            onClick={() => { logout(); navigate('/login'); }}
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
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Platform Online</span>
            </div>

            {/* Notification Bell */}
            <div className="relative notification-bell-container">
              <button
                onClick={() => setBellDropdownOpen(!bellDropdownOpen)}
                className="p-2 rounded-xl text-slate-500 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-900/80 transition-colors relative"
                title="Notifications"
              >
                <Bell size={18} className={unreadCount > 0 ? "animate-bounce" : ""} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {bellDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-panel rounded-3xl border border-slate-250/70 dark:border-dark-800/70 shadow-2xl overflow-hidden z-50 animate-fade-in text-left bg-white/95 dark:bg-dark-900/95 backdrop-blur-md">
                  <div className="p-4 border-b border-slate-200/50 dark:border-dark-800/50 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 dark:text-white">Notifications</h3>
                      <p className="text-[10px] text-slate-400 dark:text-dark-500">{unreadCount} unread messages</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] font-bold text-green-500 hover:text-green-600 transition-colors"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-dark-850">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 dark:text-dark-500 flex flex-col items-center gap-2">
                        <Inbox size={32} className="text-slate-350 dark:text-dark-600" />
                        <span className="text-xs">No notifications yet</span>
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const isUnread = n.status === 'Unread';
                        const hasActiveAlert = n.alert && n.alert.status === 'Active';
                        return (
                          <div
                            key={n.id}
                            className={`p-4 flex flex-col gap-2 transition-colors ${
                              isUnread ? 'bg-green-500/[0.02] dark:bg-green-500/[0.01]' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex gap-2.5 items-start">
                                {isUnread && (
                                  <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-green-500 flex-shrink-0" />
                                )}
                                <div>
                                  <h4 className="font-bold text-xs text-slate-800 dark:text-white leading-tight">
                                    {n.title}
                                  </h4>
                                  <p className="text-[11px] text-slate-500 dark:text-dark-400 mt-0.5 leading-normal">
                                    {n.message}
                                  </p>
                                  <span className="text-[9px] text-slate-400 dark:text-dark-500 block mt-1">
                                    {new Date(n.createdAt).toLocaleString()}
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={() => handleDeleteNotification(n.id)}
                                className="text-slate-400 hover:text-red-500 p-1 rounded transition-colors"
                                title="Delete Notification"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>

                            {/* Dropdown Action Buttons */}
                            <div className="flex items-center justify-end gap-2 mt-1">
                              {isUnread && (
                                <button
                                  onClick={() => handleMarkRead(n.id)}
                                  className="flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-dark-900 dark:hover:bg-dark-850 text-[10px] font-semibold text-slate-600 dark:text-dark-300 rounded-lg transition-colors"
                                >
                                  <Check size={10} />
                                  <span>Mark Read</span>
                                </button>
                              )}

                              {hasActiveAlert && (
                                <button
                                  onClick={() => handleResolveAlert(n.alert.id, n.id)}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-green-500 hover:bg-green-600 text-[10px] font-bold text-white rounded-lg shadow-sm transition-colors"
                                >
                                  <Check size={10} />
                                  <span>Resolve Alert</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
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

export default UserLayout;
