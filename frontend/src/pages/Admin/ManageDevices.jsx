import React, { useState, useEffect } from 'react';
import { deviceService, userService } from '../../services/api';
import { 
  Cpu, MapPin, Zap, User, Search, CircleAlert, Activity, Thermometer 
} from 'lucide-react';

const ManageDevices = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchDevices = async () => {
    try {
      const devRes = await deviceService.getDevices();
      if (devRes.success) setDevices(devRes.data);
    } catch (err) {
      setError('Could not load device configuration parameters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
    const interval = setInterval(fetchDevices, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = devices.filter(d => 
    d.deviceName.toLowerCase().includes(search.toLowerCase()) ||
    d.user.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPower = devices.reduce((acc, d) => acc + (d.power || 0), 0);
  const onlineCount = devices.filter(d => d.status === 'Running').length;

  if (loading) {
    return <div className="h-64 bg-slate-200 dark:bg-dark-800 rounded-3xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Global Smart-Meter Directory</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">View and monitor hardware metrics globally across all consumer accounts.</p>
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
              placeholder="Search device or owner..."
            />
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-200/50 dark:border-dark-800/50 flex items-center gap-3">
          <div className="p-3 bg-blue-600/10 text-blue-600 rounded-2xl">
            <Cpu size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Total Devices</span>
            <h3 className="text-xl font-black">{devices.length}</h3>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-slate-200/50 dark:border-dark-800/50 flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl">
            <Activity size={20} className="animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Online Nodes</span>
            <h3 className="text-xl font-black">{onlineCount} <span className="text-xs font-normal text-slate-400">/ {devices.length}</span></h3>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-slate-200/50 dark:border-dark-800/50 flex items-center gap-3">
          <div className="p-3 bg-purple-500/10 text-purple-500 rounded-2xl">
            <Zap size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Total Power Load</span>
            <h3 className="text-xl font-black">{totalPower.toFixed(1)} <span className="text-xs font-normal text-slate-400">W</span></h3>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of cards - View Only */}
      {filtered.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-slate-200/50 dark:border-dark-800/50">
          <Cpu size={48} className="mx-auto text-slate-350 dark:text-dark-750 mb-4" />
          <h3 className="font-bold">No registered devices found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dev) => (
            <div key={dev.id} className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 relative flex flex-col justify-between hover:scale-[1.01] transition-transform">
              <span className={`
                absolute top-4 right-4 px-2 py-0.5 rounded-full text-[10px] font-bold border
                ${dev.status === 'Running' 
                  ? 'bg-green-500/10 text-green-500 border-green-500/20 animate-pulse' 
                  : dev.status === 'Auto Disabled'
                    ? 'bg-red-500/10 text-red-500 border-red-500/20 animate-pulse'
                    : 'bg-slate-500/10 text-slate-500 border-slate-500/20'}
              `}>
                {dev.status}
              </span>

              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-600/10 text-blue-600 rounded-2xl">
                    <Cpu size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base truncate pr-16">{dev.deviceName}</h3>
                    <span className="text-xs text-slate-400 dark:text-dark-500">{dev.deviceType}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs py-3 border-y border-slate-100 dark:border-dark-800/60 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450 flex items-center gap-1"><User size={12} /> Owner User</span>
                    <span className="font-semibold text-blue-600">{dev.user.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450 flex items-center gap-1"><MapPin size={12} /> Location</span>
                    <span className="font-semibold">{dev.location}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450 flex items-center gap-1"><Zap size={12} /> Power Consumption</span>
                    <span className="font-semibold">{dev.power.toFixed(1)} W</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450 flex items-center gap-1"><Thermometer size={12} /> Temperature</span>
                    <span className="font-semibold">{dev.currentTemperature?.toFixed(1) || '—'} °C</span>
                  </div>
                </div>
              </div>

              {/* Health indicator */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-grow bg-slate-200 dark:bg-dark-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      (dev.healthScore || 100) > 75 ? 'bg-emerald-500' : 
                      (dev.healthScore || 100) > 50 ? 'bg-yellow-500' : 'bg-red-500'
                    }`} 
                    style={{ width: `${dev.healthScore || 100}%` }} 
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400">{dev.healthScore || 100}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageDevices;
