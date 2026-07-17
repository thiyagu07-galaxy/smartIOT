import React, { useState, useEffect } from 'react';
import { userService, energyService, alertService } from '../../services/api';
import { 
  Users, Cpu, AlertTriangle, Zap, BarChart3, Database, RefreshCw, TrendingUp 
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell 
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalDevices: 0, onlineDevices: 0, offlineDevices: 0, activeAlerts: 0, todayEnergy: 0, monthlyEnergy: 0 });
  const [loading, setLoading] = useState(true);
  const [recentLogs, setRecentLogs] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAdminDashboard = async () => {
    try {
      const statsRes = await userService.getAdminStats();
      if (statsRes.success) setStats(statsRes.data);

      const logsRes = await energyService.getLiveLogs();
      if (logsRes.success) {
        setRecentLogs(logsRes.data);
        const list = logsRes.data.slice(-10).map(log => ({
          time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          power: Math.round(log.power),
          temp: Math.round(log.temperature)
        }));
        setChartData(list);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminDashboard();
    const interval = setInterval(fetchAdminDashboard, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleManualSync = () => {
    setRefreshing(true);
    fetchAdminDashboard();
  };

  const deviceDistribution = [
    { name: 'Online', value: stats.onlineDevices },
    { name: 'Offline', value: stats.offlineDevices },
  ];
  const COLORS = ['#22c55e', '#ef4444'];

  if (loading) {
    return <div className="h-64 bg-slate-200 dark:bg-dark-800 rounded-3xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      {/* Header action */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">System Status Control</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Live supervisor logs of all network smart-meters.</p>
        </div>
        <button 
          onClick={handleManualSync}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-750 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/10"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          <span>Sync Core Diagnostics</span>
        </button>
      </div>

      {/* Stats KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Total Users */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase font-semibold">Total Accounts</span>
              <h3 className="text-2xl font-black mt-2 text-slate-800 dark:text-white">{stats.totalUsers}</h3>
            </div>
            <div className="p-3 bg-blue-600/10 text-blue-600 rounded-2xl">
              <Users size={20} />
            </div>
          </div>
          <span className="text-[10px] text-slate-450 dark:text-dark-500 block mt-4">Active registered consumers</span>
        </div>

        {/* Total Devices */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase font-semibold">Smart Meters</span>
              <h3 className="text-2xl font-black mt-2 text-slate-800 dark:text-white">{stats.totalDevices}</h3>
            </div>
            <div className="p-3 bg-indigo-600/10 text-indigo-600 rounded-2xl">
              <Cpu size={20} />
            </div>
          </div>
          <span className="text-[10px] text-slate-450 dark:text-dark-500 block mt-4">{stats.onlineDevices} Online / {stats.offlineDevices} Offline</span>
        </div>

        {/* Today's Usage */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase font-semibold">Today's Load</span>
              <h3 className="text-2xl font-black mt-2 text-slate-800 dark:text-white">{stats.todayEnergy.toFixed(2)} <span className="text-xs font-normal">kWh</span></h3>
            </div>
            <div className="p-3 bg-purple-600/10 text-purple-600 rounded-2xl">
              <Zap size={20} />
            </div>
          </div>
          <span className="text-[10px] text-slate-450 dark:text-dark-500 block mt-4">Grid-wide consumption</span>
        </div>

        {/* Monthly Usage */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase font-semibold">Monthly Load</span>
              <h3 className="text-2xl font-black mt-2 text-slate-800 dark:text-white">{stats.monthlyEnergy.toFixed(2)} <span className="text-xs font-normal">kWh</span></h3>
            </div>
            <div className="p-3 bg-emerald-600/10 text-emerald-600 rounded-2xl">
              <TrendingUp size={20} />
            </div>
          </div>
          <span className="text-[10px] text-slate-450 dark:text-dark-500 block mt-4">Cumulative this month</span>
        </div>

        {/* System Alerts */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase font-semibold">Active Warnings</span>
              <h3 className="text-2xl font-black mt-2 text-red-500">{stats.activeAlerts}</h3>
            </div>
            <div className="p-3 bg-red-600/10 text-red-500 rounded-2xl">
              <AlertTriangle size={20} />
            </div>
          </div>
          <span className={`text-[10px] font-semibold block mt-4 ${stats.activeAlerts > 0 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
            {stats.activeAlerts > 0 ? 'Urgent grids warnings detected' : 'All parameters standard'}
          </span>
        </div>
      </div>

      {/* Grid of charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time grid load chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <h4 className="font-bold text-base mb-6">Real-Time Cumulative Power Load (Watts)</h4>
          <div className="h-[300px]">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">Waiting for live data feed...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-dark-800" />
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis unit="W" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ borderRadius: 16 }} />
                  <Legend verticalAlign="top" height={36} />
                  <Line name="System Draw" type="monotone" dataKey="power" stroke="#2563eb" strokeWidth={2.5} activeDot={{ r: 6 }} dot={false} />
                  <Line name="Thermal Stress" type="monotone" dataKey="temp" stroke="#ea580c" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Device Status Breakdown */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col justify-between">
          <h4 className="font-bold text-base mb-6">Appliance Network Status</h4>
          <div className="h-[200px] flex items-center justify-center">
            {stats.totalDevices === 0 ? (
              <div className="text-sm text-slate-400">No appliances registered</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deviceDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {deviceDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 16 }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="text-xs text-center text-slate-400 py-2 border-t border-slate-100 dark:border-dark-800">
            {stats.onlineDevices} devices currently online and transmitting.
          </div>
        </div>
      </div>

      {/* System logs tail summary */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
        <div className="flex justify-between items-center mb-6">
          <h4 className="font-bold text-base">Network Telemetry Logs Tail</h4>
          <div className="flex items-center gap-1 text-[11px] text-blue-500 font-semibold bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            <span>Active Diagnostics Pipeline</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-dark-800 text-slate-400 dark:text-dark-500 uppercase tracking-wider font-semibold">
                <th className="py-2.5">Owner User</th>
                <th className="py-2.5">Device Target</th>
                <th className="py-2.5">Voltage</th>
                <th className="py-2.5">Current</th>
                <th className="py-2.5">Power</th>
                <th className="py-2.5">Temperature</th>
                <th className="py-2.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-800">
              {recentLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-4 text-center text-slate-400">Waiting for simulated telemetry feed transmission...</td>
                </tr>
              ) : (
                recentLogs.slice(0, 6).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/50 transition-colors">
                    <td className="py-3 font-semibold">{log.device.user.name}</td>
                    <td className="py-3">{log.device.deviceName} ({log.device.deviceType})</td>
                    <td className="py-3">{log.voltage.toFixed(1)} V</td>
                    <td className="py-3">{log.current.toFixed(2)} A</td>
                    <td className="py-3 text-blue-500 font-semibold">{log.power.toFixed(1)} W</td>
                    <td className="py-3 text-orange-500">{log.temperature.toFixed(1)} °C</td>
                    <td className="py-3 text-right text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
