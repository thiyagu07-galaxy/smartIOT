import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/api';
import { Lock, Mail, User, Phone, AlertCircle, ArrowRight, Zap, CheckCircle2, Eye, EyeOff } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleFieldChange = (key) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^\+\d{1,3}\d{6,14}$/;

    if (!formData.name.trim()) {
      nextErrors.name = 'Full name is required';
    }

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!emailPattern.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }

    if (!formData.phone.trim()) {
      nextErrors.phone = 'Phone number is required';
    } else if (!phonePattern.test(formData.phone.trim())) {
      nextErrors.phone = 'Use country code like +91 or +1';
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required';
    } else {
      if (formData.password.length < 8) {
        nextErrors.password = 'Password must be at least 8 characters';
      }
      if (!/[A-Z]/.test(formData.password)) {
        nextErrors.password = nextErrors.password || 'Add at least one uppercase letter';
      }
      if (!/[a-z]/.test(formData.password)) {
        nextErrors.password = nextErrors.password || 'Add at least one lowercase letter';
      }
      if (!/\d/.test(formData.password)) {
        nextErrors.password = nextErrors.password || 'Add at least one number';
      }
      if (!/[^A-Za-z0-9]/.test(formData.password)) {
        nextErrors.password = nextErrors.password || 'Add at least one special character';
      }
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    return nextErrors;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setError('Please fix the highlighted fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.register(formData);
      if (res?.success) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 2500);
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err) {
      const message = err.message || 'Registration error';
      if (message.toLowerCase().includes('email')) {
        setErrors((prev) => ({ ...prev, email: message }));
      } else if (message.toLowerCase().includes('password')) {
        setErrors((prev) => ({ ...prev, password: message, confirmPassword: message }));
      } else if (message.toLowerCase().includes('phone')) {
        setErrors((prev) => ({ ...prev, phone: message }));
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const passwordHint = 'Use at least 8 characters, uppercase, lowercase, number and one special character.';

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl text-white shadow-lg shadow-green-500/25 mb-4">
            <Zap size={26} />
          </div>
          <h1 className="text-2xl font-black">Create your account</h1>
          <p className="text-sm text-slate-500 dark:text-dark-400 mt-1">Start monitoring your energy for free</p>
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 shadow-xl">
          {error && (
            <div className="flex items-center gap-2 p-3.5 bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 rounded-2xl text-sm mb-6">
              <AlertCircle size={15} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 size={48} className="mx-auto text-green-500" />
              <h3 className="font-bold text-lg">Account Created!</h3>
              <p className="text-sm text-slate-500 dark:text-dark-400">Redirecting you to sign in...</p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-dark-500">
                    <User size={15} />
                  </span>
                  <input
                    type="text"
                    placeholder="John Smith"
                    value={formData.name}
                    onChange={handleFieldChange('name')}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border ${errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-800'} bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm transition-all`}
                  />
                </div>
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-dark-500">
                    <Mail size={15} />
                  </span>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={handleFieldChange('email')}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-800'} bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm transition-all`}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-dark-500">
                    <Phone size={15} />
                  </span>
                  <input
                    type="tel"
                    placeholder="+1 234 567 8900"
                    value={formData.phone}
                    onChange={handleFieldChange('phone')}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border ${errors.phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-800'} bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm transition-all`}
                  />
                </div>
                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">New Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-dark-500">
                      <Lock size={15} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleFieldChange('password')}
                      className={`w-full pl-10 pr-11 py-3 rounded-2xl border ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-800'} bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm transition-all`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Confirm Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-dark-500">
                      <Lock size={15} />
                    </span>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleFieldChange('confirmPassword')}
                      className={`w-full pl-10 pr-11 py-3 rounded-2xl border ${errors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-800'} bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm transition-all`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-dark-400">{passwordHint}</p>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-semibold rounded-2xl transition-all shadow-md shadow-green-500/20 mt-2"
              >
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-dark-400">
            Already have an account?{' '}
            <Link to="/login" className="text-green-600 dark:text-green-400 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
