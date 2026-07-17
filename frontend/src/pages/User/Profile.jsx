import React, { useState, useEffect } from 'react';
import { userService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  User, Mail, Phone, Shield, CircleCheck, CircleAlert, RefreshCw 
} from 'lucide-react';

const Profile = () => {
  const { user, login } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await userService.getProfile();
      if (res.success) {
        setName(res.data.name);
        setPhone(res.data.phone || '');
        setEmail(res.data.email);
      }
    } catch (err) {
      setError('Could not load profile details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setSaving(true);
    try {
      const res = await userService.updateProfile({ name, phone });
      if (res.success) {
        setSuccess(true);
        // Sync context
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          parsed.name = name;
          parsed.phone = phone;
          localStorage.setItem('user', JSON.stringify(parsed));
          login({ token: localStorage.getItem('token'), ...parsed });
        }
      }
    } catch (err) {
      setError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 bg-slate-200 dark:bg-dark-800 rounded-3xl animate-shimmer" />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile Settings</h1>
        <p className="text-sm text-slate-400 dark:text-dark-500">Manage account information and security variables.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-500/10 text-green-500 rounded-2xl text-sm border border-green-500/15 flex items-center gap-2">
          <CircleCheck size={16} />
          <span>Profile changes saved successfully!</span>
        </div>
      )}

      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
        <form onSubmit={handleUpdate} className="space-y-6">
          {/* Avatar summary */}
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100 dark:border-dark-800">
            <div className="w-16 h-16 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center font-bold text-2xl">
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-lg">{name}</h3>
              <span className="text-xs text-slate-400 dark:text-dark-500">Registered: {user?.role} Account</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Phone Line</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                  <Phone size={16} />
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                  placeholder="No phone registered"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Email Address (Read-only)</label>
            <div className="relative opacity-60">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                <Mail size={16} />
              </span>
              <input
                type="email"
                disabled
                value={email}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-slate-100 dark:bg-dark-950 text-sm cursor-not-allowed outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Security Clearance Role</label>
            <div className="relative opacity-60">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                <Shield size={16} />
              </span>
              <input
                type="text"
                disabled
                value={user?.role || 'USER'}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-slate-100 dark:bg-dark-950 text-sm cursor-not-allowed outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 disabled:bg-slate-300 dark:disabled:bg-dark-800 text-white font-semibold rounded-2xl transition-all shadow-md shadow-green-500/10"
          >
            {saving ? <RefreshCw className="animate-spin" size={16} /> : null}
            <span>{saving ? 'Saving changes...' : 'Save Profile Details'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
