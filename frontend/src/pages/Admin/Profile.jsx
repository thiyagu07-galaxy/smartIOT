import React, { useState, useEffect } from 'react';
import { userService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Shield, CircleCheck, CircleAlert, RefreshCw } from 'lucide-react';

const Profile = () => {
  const { user, login } = useAuth();
  const [name, setName] = useState('');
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
      const res = await userService.updateProfile({ name });
      if (res.success) {
        setSuccess(true);
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          parsed.name = name;
          localStorage.setItem('user', JSON.stringify(parsed));
          login({ token: localStorage.getItem('token'), ...parsed });
        }
        setTimeout(() => setSuccess(false), 4000);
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
        <h1 className="text-2xl font-bold">Admin Profile</h1>
        <p className="text-sm text-slate-400 dark:text-dark-500">Root authorization variables configuration details.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl text-sm border border-blue-500/15 flex items-center gap-2">
          <CircleCheck size={16} />
          <span>Profile updated successfully!</span>
        </div>
      )}

      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
        <form onSubmit={handleUpdate} className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100 dark:border-dark-800">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/10 text-blue-600 flex items-center justify-center font-bold text-2xl">
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-lg">{name}</h3>
              <span className="text-xs text-slate-400 dark:text-dark-500">Level: Root Supervisor</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Supervisor Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none text-sm"
              />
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
            <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Security Authorization Level</label>
            <div className="relative opacity-60">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                <Shield size={16} />
              </span>
              <input
                type="text"
                disabled
                value={user?.role || 'ADMIN'}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-slate-100 dark:bg-dark-950 text-sm cursor-not-allowed outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-dark-800 text-white font-semibold rounded-2xl transition-all shadow-md shadow-blue-500/10"
          >
            {saving ? <RefreshCw className="animate-spin" size={16} /> : null}
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
