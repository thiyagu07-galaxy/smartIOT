import React, { useState, useEffect } from 'react';
import { energyService } from '../../services/api';
import { 
  Database, Search, RefreshCw, Clock, SlidersHorizontal, CircleAlert 
} from 'lucide-react';

const EnergyLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await energyService.getLiveLogs();
      if (res.success) {
        setLogs(res.data);
      }
    } catch (err) {
      setError('Could not fetch energy logs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleSync = () => {
    setRefreshing(true);
    fetchLogs();
  };

  const filtered = logs.filter(log => 
    log.device.deviceName.toLowerCase().includes(search.toLowerCase()) ||
    log.device.user.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Grid Telemetry Logs</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Live database audit trace of sensor readings.</p>
        </div>

        <div className="flex items-center gap-3">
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

          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`
              px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border
              ${autoRefresh 
                ? 'bg-blue-600/10 text-blue-600 border-blue-500/25' 
                : 'bg-slate-100 dark:bg-dark-900 text-slate-500 border-transparent'}
            `}
          >
            {autoRefresh ? 'Live Feed Active' : 'Feed Paused'}
          </button>

          <button
            onClick={handleSync}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-900 dark:hover:bg-dark-850 rounded-xl transition-colors"
            title="Force reload"
          >
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Tables log grid */}
      <div className="glass-panel rounded-3xl border border-slate-200/50 dark:border-dark-800/50 overflow-hidden flex flex-col">
        {loading ? (
          <div className="p-12 text-center animate-pulse space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 bg-slate-200 dark:bg-dark-800 rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Database size={48} className="mx-auto text-slate-350 dark:text-dark-750 mb-4" />
            <h3 className="font-bold mb-1">No telemetry logs found</h3>
            <p className="text-xs">Simulate device values by configuring appliances or waiting for trigger runs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-dark-800 text-slate-400 dark:text-dark-500 uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Log ID</th>
                  <th className="px-6 py-4">Consumer</th>
                  <th className="px-6 py-4">Device</th>
                  <th className="px-6 py-4">Voltage</th>
                  <th className="px-6 py-4">Current</th>
                  <th className="px-6 py-4">Power</th>
                  <th className="px-6 py-4">Temp</th>
                  <th className="px-6 py-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-800">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-500">#{log.id}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-white">{log.device.user.name}</td>
                    <td className="px-6 py-4 font-medium">{log.device.deviceName} ({log.device.deviceType})</td>
                    <td className="px-6 py-4">{log.voltage.toFixed(1)} V</td>
                    <td className="px-6 py-4">{log.current.toFixed(2)} A</td>
                    <td className="px-6 py-4 text-blue-500 font-semibold">{log.power.toFixed(1)} W</td>
                    <td className="px-6 py-4 text-orange-500">{log.temperature.toFixed(1)} °C</td>
                    <td className="px-6 py-4 text-right text-slate-450 flex items-center justify-end gap-1.5 mt-1">
                      <Clock size={12} className="text-slate-400" />
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnergyLogs;
