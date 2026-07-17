import React, { useState, useEffect } from 'react';
import { alertService } from '../../services/api';
import { 
  AlertTriangle, Search, CircleAlert, Sparkles, User, Send, CheckCircle, Bell 
} from 'lucide-react';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('Active'); // Active, Resolved, All
  const [search, setSearch] = useState('');
  const [sendingId, setSendingId] = useState(null);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await alertService.getAlerts(filter === 'All' ? '' : filter);
      if (res.success) {
        setAlerts(res.data);
      }
    } catch (err) {
      setError('Could not fetch grid warnings log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [filter]);

  const handleSendNotification = async (alertId, userName) => {
    setSendingId(alertId);
    setError('');
    setSuccess('');
    try {
      const res = await alertService.sendNotification(alertId);
      if (res.success) {
        setSuccess(`Reminder notification sent to ${userName} successfully!`);
        setTimeout(() => setSuccess(''), 5000);
      }
    } catch (err) {
      setError(err.message || 'Failed to send notification');
    } finally {
      setSendingId(null);
    }
  };

  const filtered = alerts.filter(a => 
    a.device.deviceName.toLowerCase().includes(search.toLowerCase()) ||
    a.device.user.name.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = alerts.filter(a => a.status === 'Active').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Grid Safety Warnings</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Supervise safety limits, voltage spikes, and heating indicators globally.</p>
        </div>

        <div className="flex items-center gap-3">
          {activeCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 text-red-500 rounded-full text-xs font-bold border border-red-500/20 animate-pulse">
              <AlertTriangle size={14} />
              <span>{activeCount} Active</span>
            </div>
          )}
          <div className="relative max-w-xs w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-850 bg-white dark:bg-dark-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none text-sm shadow-sm"
              placeholder="Search user or device..."
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-sm border border-emerald-500/15 flex items-center gap-2 animate-bounce">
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
                ? 'bg-white dark:bg-dark-800 text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}
            `}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Grid Warnings List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-200 dark:bg-dark-800 rounded-3xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-slate-200/50 dark:border-dark-800/50">
          <Sparkles size={48} className="mx-auto text-blue-500/20 mb-4" />
          <h3 className="font-bold">No active warnings found</h3>
          <p className="text-xs text-slate-400 dark:text-dark-500">All consumer nodes running within safe margins.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((alert) => (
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
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{alert.alertType}</h4>
                    <span className="text-[10px] text-slate-400 dark:text-dark-500">on {alert.device.deviceName}</span>
                    <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                      <User size={10} />
                      <span>{alert.device.user.name}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-dark-400 mt-1">{alert.message}</p>
                  <span className="text-[10px] text-slate-450 dark:text-dark-600 block mt-2">Raised: {new Date(alert.createdAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Status and Action */}
              <div className="flex items-center gap-3 flex-shrink-0">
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
                    onClick={() => handleSendNotification(alert.id, alert.device.user.name)}
                    disabled={sendingId === alert.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-dark-700 text-white font-bold text-[11px] rounded-xl transition-all shadow-md shadow-blue-600/10"
                    title="Send reminder notification to user"
                  >
                    {sendingId === alert.id ? (
                      <>
                        <Bell size={12} className="animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send size={12} />
                        <span>Notify User</span>
                      </>
                    )}
                  </button>
                )}

                {alert.status === 'Resolved' && (
                  <span className="text-[10px] text-slate-400 italic">
                    Resolved by User
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info banner */}
      <div className="glass-panel p-4 rounded-2xl border border-blue-500/10 bg-blue-500/[0.02] flex items-start gap-3">
        <Bell size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-500 dark:text-dark-400">
          <p className="font-bold text-slate-700 dark:text-slate-300 mb-1">Admin Alert Policy</p>
          <p>As a system administrator, you can monitor all alerts but cannot resolve them directly. Only the device owner (user) can resolve their alerts. If a user has not resolved an active alert, use the <strong>"Notify User"</strong> button to send them a reminder notification.</p>
        </div>
      </div>
    </div>
  );
};

export default Alerts;
