import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/api';
import { Lock, Mail, User, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

const AdminRegister = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authService.adminRegister(formData);
      if (res && res.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/admin/login');
        }, 2000);
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.message || 'Registration error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 px-4">
      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 shadow-lg relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-b-full" />
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            <ShieldCheck className="text-blue-600" />
            <span>Register Admin</span>
          </h2>
          <p className="text-sm text-slate-400 dark:text-dark-500 mt-1">Create root supervisor credentials</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 rounded-2xl text-sm mb-6">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 rounded-2xl text-sm mb-6 text-center">
            <span className="font-semibold block">Admin Created Successfully!</span>
            <span>Redirecting to admin login...</span>
          </div>
        )}

        {!success && (
          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Admin Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all text-sm"
                  placeholder="Root Admin"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all text-sm"
                  placeholder="admin@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all text-sm"
                  placeholder="•••••••• (Min 6 characters)"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-dark-800 text-white font-semibold rounded-2xl transition-all shadow-md shadow-blue-600/10"
            >
              <span>{loading ? 'Creating Admin...' : 'Sign Up'}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        )}

        <div className="mt-8 text-center text-xs text-slate-400 dark:text-dark-500">
          <span>Already have an admin account? <Link to="/admin/login" className="text-blue-500 hover:underline font-semibold">Sign in here</Link></span>
        </div>
      </div>
    </div>
  );
};

export default AdminRegister;
