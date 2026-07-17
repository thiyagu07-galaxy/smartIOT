import React, { useState, useEffect } from 'react';
import { alertService } from '../../services/api';
import { 
  AlertTriangle, CheckCircle, ShieldAlert, CircleAlert, Sparkles 
} from 'lucide-react';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('Active'); // Active, Resolved, All

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      // If filter is 'All', pass empty string to load all
      const res = await alertService.getAlerts(filter === 'All' ? '' : filter);
      if (res.success) {
        setAlerts(res.data);
      }
    } catch (err) {
      setError('Could not load alerts list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [filter]);

  const handleResolve = async (id) => {
    setError('');
    setSuccess('');
    try {
      const res = await alertService.resolveAlert(id);
      if (res.success) {
        setSuccess('Alert resolved successfully! Simulated email and SMS confirmation notifications dispatched.');
        fetchAlerts();
        setTimeout(() => setSuccess(''), 5000);
      }
    } catch (err) {
      setError(err.message || 'Failed to resolve alert');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Safety and Threshold Warnings</h1>
        <p className="text-sm text-slate-400 dark:text-dark-500">Review grid warnings and appliance safety flags.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 rounded-2xl text-sm border border-emerald-500/15 flex items-center gap-2">
          <CheckCircle size={16} />
          <span>{success}</span>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 dark:bg-dark-900/60 border border-slate-200/20 rounded-2xl max-w-xs">
        {['Active', 'Resolved', 'All'].map((opt) => (
          <button
            key={opt}
            onClick={() => setFilter(opt)}
            className={`
              flex-grow py-2 rounded-xl text-sm font-semibold capitalize transition-all
              ${filter === opt 
                ? 'bg-white dark:bg-dark-800 text-green-500 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}
            `}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Alerts list */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-200 dark:bg-dark-800 rounded-3xl" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-slate-200/50 dark:border-dark-800/50">
          <Sparkles size={48} className="mx-auto text-green-500/30 mb-4" />
          <h3 className="font-bold text-slate-855 dark:text-white mb-1">No alerts found</h3>
          <p className="text-xs text-slate-400 dark:text-dark-500">All appliances operating within standard physical safety parameters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`
                glass-panel p-5 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all
                ${alert.status === 'Active' 
                  ? 'border-red-500/15 bg-red-500/[0.02] dark:bg-red-500/[0.01]' 
                  : 'border-slate-200/50 dark:border-dark-800/50'}
              `}
            >
              <div className="flex gap-4 items-start">
                <div className={`p-3 rounded-2xl flex-shrink-0 ${alert.status === 'Active' ? 'bg-red-500/10 text-red-500' : 'bg-slate-100 dark:bg-dark-900 text-slate-400'}`}>
                  <AlertTriangle size={20} className={alert.status === 'Active' ? 'animate-bounce' : ''} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{alert.alertType}</h4>
                    <span className="text-[10px] text-slate-400 dark:text-dark-500">on {alert.device.deviceName}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-dark-400 mt-1">{alert.message}</p>
                  <span className="text-[10px] text-slate-450 dark:text-dark-600 block mt-2">Raised: {new Date(alert.createdAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Action trigger */}
              <div className="flex items-center gap-3">
                <span className={`
                  px-2.5 py-0.5 rounded-full text-[10px] font-bold border
                  ${alert.status === 'Active' 
                    ? 'bg-red-500/10 text-red-500 border-red-500/20' 
                    : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}
                `}>
                  {alert.status}
                </span>

                {alert.status === 'Active' && (
                  <button
                    onClick={() => handleResolve(alert.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
                  >
                    <CheckCircle size={12} />
                    <span>Resolve</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Alerts;
