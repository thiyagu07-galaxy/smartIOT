import React, { useState, useEffect } from 'react';
import { deviceService, energyService } from '../../services/api';
import { 
  TrendingUp, Activity, Award, CheckCircle, Zap, ShieldAlert 
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell 
} from 'recharts';

const Analytics = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeStats, setTypeStats] = useState([]);
  const [liveLogs, setLiveLogs] = useState([]);

  const fetchAnalyticsData = async () => {
    try {
      const devRes = await deviceService.getDevices();
      if (devRes.success) {
        setDevices(devRes.data);
        // Group by device type for aggregation
        const groups = {};
        devRes.data.forEach(d => {
          if (!groups[d.deviceType]) {
            groups[d.deviceType] = { count: 0, power: 0, energy: 0 };
          }
          groups[d.deviceType].count += 1;
          groups[d.deviceType].power += d.power;
          groups[d.deviceType].energy += d.energy;
        });
        
        const list = Object.keys(groups).map(key => ({
          type: key,
          count: groups[key].count,
          power: Math.round(groups[key].power),
          energy: Number(groups[key].energy.toFixed(3))
        }));
        setTypeStats(list);
      }

      const logsRes = await energyService.getLiveLogs();
      if (logsRes.success) {
        setLiveLogs(logsRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
    const interval = setInterval(fetchAnalyticsData, 5000);
    return () => clearInterval(interval);
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  const topDevices = [...devices]
    .sort((a, b) => b.energy - a.energy)
    .slice(0, 3);

  if (loading) {
    return <div className="h-64 bg-slate-200 dark:bg-dark-800 rounded-3xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Aggregated System Analytics</h1>
        <p className="text-sm text-slate-400 dark:text-dark-500">Analyze performance curves and load statistics globally.</p>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top consumers highlight */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm mb-4 flex items-center gap-2">
              <Award size={16} className="text-yellow-500" />
              <span>Top Consuming Appliances</span>
            </h4>
            <div className="space-y-3">
              {topDevices.map((dev, i) => (
                <div key={dev.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-dark-900/50 border border-slate-100 dark:border-dark-850">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600/10 text-blue-600 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <div>
                      <h5 className="font-bold text-xs">{dev.deviceName}</h5>
                      <span className="text-[10px] text-slate-400 dark:text-dark-500">{dev.deviceType} | {dev.user.name}</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-blue-600">{dev.energy.toFixed(2)} kWh</span>
                </div>
              ))}
              {topDevices.length === 0 && (
                <div className="text-center text-xs text-slate-400 py-6">No appliance telemetry loaded.</div>
              )}
            </div>
          </div>
        </div>

        {/* Global power load comparison chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <h4 className="font-bold text-sm mb-6 flex items-center gap-2">
            <Zap size={16} className="text-blue-600 animate-pulse" />
            <span>Load Signature by Device Type (Watts)</span>
          </h4>
          <div className="h-[220px]">
            {typeStats.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">Loading charts parameters...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-dark-800" />
                  <XAxis dataKey="type" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                  <YAxis unit=" W" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ borderRadius: 16 }} />
                  <Bar name="Active Load" dataKey="power" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom chart grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device type distribution pie */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <h4 className="font-bold text-sm mb-6">Device Allocation breakdown</h4>
          <div className="h-[250px] flex items-center justify-center">
            {typeStats.length === 0 ? (
              <div className="text-sm text-slate-400">Loading...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={typeStats}
                    nameKey="type"
                    dataKey="count"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {typeStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 16 }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Aggregated energy trend */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <h4 className="font-bold text-sm mb-6">Accumulated Energy by Device Type (kWh)</h4>
          <div className="h-[250px]">
            {typeStats.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">Loading...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-dark-800" />
                  <XAxis dataKey="type" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                  <YAxis unit=" kWh" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ borderRadius: 16 }} />
                  <Bar name="Energy Logged" dataKey="energy" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
