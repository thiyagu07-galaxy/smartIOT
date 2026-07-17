import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import { Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

const UserLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authService.userLogin({ email, password });
      if (res && res.success) {
        login(res.data);
        navigate('/user/dashboard');
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err) {
      setError(err.message || 'Connection error. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="max-w-md mx-auto my-16 px-4">
      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 shadow-lg relative">
        {/* Glow accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-b-full" />
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold">User Access Panel</h2>
          <p className="text-sm text-slate-400 dark:text-dark-500 mt-1">Smart meter logs and system parameters</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 rounded-2xl text-sm mb-6">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                placeholder="name@example.com"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 disabled:bg-slate-300 dark:disabled:bg-dark-800 text-white font-semibold rounded-2xl transition-all shadow-md shadow-green-500/10"
          >
            <span>{loading ? 'Logging in...' : 'Sign In'}</span>
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="mt-8 text-center text-xs space-y-2 text-slate-400 dark:text-dark-500">
          <p>Don't have an account? <Link to="/register" className="text-green-500 hover:underline font-semibold">Register user</Link></p>
          <p>Are you an Admin? <Link to="/system/login" className="text-slate-800 dark:text-slate-200 hover:underline font-bold">Admin sign-in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
