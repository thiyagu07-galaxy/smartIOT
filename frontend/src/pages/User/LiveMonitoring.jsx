import React, { useState, useEffect } from 'react';
import { deviceService, energyService } from '../../services/api';
import { 
  Zap, Thermometer, Gauge, Activity, RefreshCw, CircleAlert, Play, Pause 
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const LiveMonitoring = () => {
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [liveLog, setLiveLog] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pollingActive, setPollingActive] = useState(true);

  const fetchDevices = async () => {
    try {
      const res = await deviceService.getDevices();
      if (res.success && res.data.length > 0) {
        setDevices(res.data);
        setSelectedDeviceId(res.data[0].id.toString());
      }
    } catch (err) {
      setError('Could not load devices list');
    } finally {
      setLoading(false);
    }
  };

  const fetchDeviceData = async () => {
    if (!selectedDeviceId) return;
    try {
      const historyRes = await energyService.getHistory(selectedDeviceId, 1); // Get history for last 1 hour
      if (historyRes.success) {
        setHistory(historyRes.data);
        if (historyRes.data.length > 0) {
          // Last element is the most recent log
          const latestLog = historyRes.data[historyRes.data.length - 1];
          setLiveLog(latestLog);
          setSelectedDevice(latestLog.device);
        } else {
          setLiveLog(null);
        }
      }
    } catch (err) {
      console.error('Error fetching live data', err);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  useEffect(() => {
    fetchDeviceData();
    if (!pollingActive) return;
    const interval = setInterval(fetchDeviceData, 5000);
    return () => clearInterval(interval);
  }, [selectedDeviceId, pollingActive]);

  const currentDevice = devices.find(d => d.id.toString() === selectedDeviceId);

  const chartData = history.map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    power: Math.round(log.power),
    voltage: Math.round(log.voltage),
    current: Number(log.current.toFixed(2)),
    temp: Math.round(log.temperature),
  }));

  if (loading) {
    return <div className="h-64 bg-slate-200 dark:bg-dark-800 rounded-3xl animate-shimmer" />;
  }

  return (
    <div className="space-y-6">
      {/* Selector and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Appliance Live Stream</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Live telemetry diagnostics updated every 5 seconds.</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedDeviceId}
            onChange={(e) => {
              setSelectedDeviceId(e.target.value);
              setLiveLog(null);
              setHistory([]);
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-850 bg-white dark:bg-dark-900 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm font-semibold shadow-sm"
          >
            {devices.map(d => (
              <option key={d.id} value={d.id}>{d.deviceName} ({d.deviceType})</option>
            ))}
          </select>

          <button
            onClick={() => setPollingActive(!pollingActive)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all
              ${pollingActive 
                ? 'bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500/20' 
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-dark-900 text-slate-500'}
            `}
          >
            <RefreshCw size={16} className={pollingActive ? 'animate-spin' : ''} />
            <span>{pollingActive ? 'Stream Active' : 'Stream Paused'}</span>
          </button>
        </div>
      </div>

      {devices.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 border border-slate-200/50 dark:border-dark-800/50">
          <CircleAlert size={48} className="mx-auto text-slate-300 dark:text-dark-700" />
          <h3 className="text-lg font-bold">No Active Devices</h3>
          <p className="text-sm text-slate-400 dark:text-dark-500 max-w-sm mx-auto">Please configure at least one device in the 'My Devices' panel to inspect live diagnostic feeds.</p>
        </div>
      ) : (currentDevice && currentDevice.status !== 'Running' && !liveLog) ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-slate-200/50 dark:border-dark-800/50 space-y-4">
          <CircleAlert size={48} className="mx-auto text-slate-400 dark:text-dark-600" />
          <h3 className="text-lg font-bold">Appliance Telemetry Inactive</h3>
          <p className="text-sm text-slate-405 dark:text-dark-500 max-w-sm mx-auto">
            The selected appliance <strong>{currentDevice?.deviceName}</strong> is currently <strong>{currentDevice?.status}</strong>. Please start the stream to view live diagnostic parameters.
          </p>
          <button
            onClick={async () => {
              try {
                await deviceService.startMonitoring(currentDevice.id);
                await fetchDevices();
                fetchDeviceData();
              } catch (err) {
                setError('Failed to start device monitoring');
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl text-sm transition-colors shadow-md shadow-green-500/10"
          >
            <Play size={16} />
            <span>Start Telemetry Stream</span>
          </button>
        </div>
      ) : !liveLog ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-slate-200/50 dark:border-dark-800/50">
          <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4" />
          <h3 className="text-base font-bold">Connecting to appliance sensor...</h3>
          <p className="text-xs text-slate-400 dark:text-dark-500 mt-1">Establishing real-time connection. Please wait a few seconds...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Appliance Control & Quick Info */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-500/10 text-green-500 rounded-2xl">
                <Gauge size={22} />
              </div>
              <div>
                <h4 className="font-bold text-base">{currentDevice?.deviceName} ({currentDevice?.deviceType})</h4>
                <p className="text-xs text-slate-400 dark:text-dark-500">
                  Status: <span className={`font-bold ${currentDevice?.status === 'Running' ? 'text-green-500 animate-pulse' : currentDevice?.status === 'Auto Disabled' ? 'text-red-500' : 'text-slate-500'}`}>{currentDevice?.status}</span> | Location: {currentDevice?.location}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              {currentDevice?.status === 'Running' ? (
                <button
                  onClick={async () => {
                    try {
                      await deviceService.stopMonitoring(currentDevice.id);
                      await fetchDevices();
                      fetchDeviceData();
                    } catch (err) {
                      setError('Failed to stop telemetry');
                    }
                  }}
                  className="px-4 py-2 bg-yellow-500/15 hover:bg-yellow-500 hover:text-white rounded-xl text-xs font-bold text-yellow-600 transition-all flex items-center gap-1.5"
                >
                  <Activity size={14} className="animate-pulse" />
                  <span>Stop Appliance Stream</span>
                </button>
              ) : (
                <button
                  onClick={async () => {
                    try {
                      await deviceService.startMonitoring(currentDevice.id);
                      await fetchDevices();
                      fetchDeviceData();
                    } catch (err) {
                      setError('Failed to start telemetry');
                    }
                  }}
                  className="px-4 py-2 bg-emerald-500/15 hover:bg-emerald-500 hover:text-white rounded-xl text-xs font-bold text-emerald-600 transition-all flex items-center gap-1.5"
                >
                  <Play size={14} />
                  <span>Start Appliance Stream</span>
                </button>
              )}
            </div>
          </div>
          {/* Diagnostic telemetry grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Voltage */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase tracking-wider block">Grid Voltage</span>
              <h3 className="text-2xl font-black mt-2 text-slate-800 dark:text-white">{liveLog.voltage.toFixed(1)} <span className="text-xs font-normal">V</span></h3>
              <div className="w-full bg-slate-100 dark:bg-dark-800 h-1.5 rounded-full mt-4 overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: `${(liveLog.voltage / 260) * 100}%` }} />
              </div>
            </div>

            {/* Current */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase tracking-wider block">Current Draw</span>
              <h3 className="text-2xl font-black mt-2 text-slate-800 dark:text-white">{liveLog.current.toFixed(2)} <span className="text-xs font-normal">A</span></h3>
              <div className="w-full bg-slate-100 dark:bg-dark-800 h-1.5 rounded-full mt-4 overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full" style={{ width: `${(liveLog.current / 15) * 100}%` }} />
              </div>
            </div>

            {/* Power */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase tracking-wider block">Power Output</span>
              <h3 className="text-2xl font-black mt-2 text-green-500">{liveLog.power.toFixed(1)} <span className="text-xs font-normal">W</span></h3>
              <div className="w-full bg-slate-100 dark:bg-dark-800 h-1.5 rounded-full mt-4 overflow-hidden">
                <div className="bg-green-500 h-full rounded-full" style={{ width: `${Math.min((liveLog.power / 1500) * 100, 100)}%` }} />
              </div>
            </div>

            {/* Temperature */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase tracking-wider block">Core Temperature</span>
              <h3 className={`text-2xl font-black mt-2 ${liveLog.temperature > 45 ? 'text-red-500 animate-pulse' : 'text-slate-800 dark:text-white'}`}>
                {liveLog.temperature.toFixed(1)} <span className="text-xs font-normal">°C</span>
              </h3>
              <div className="w-full bg-slate-100 dark:bg-dark-800 h-1.5 rounded-full mt-4 overflow-hidden">
                <div className={`h-full rounded-full ${liveLog.temperature > 45 ? 'bg-red-500' : 'bg-orange-500'}`} style={{ width: `${(liveLog.temperature / 80) * 100}%` }} />
              </div>
            </div>

            {/* Energy accumulated */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <span className="text-xs text-slate-400 dark:text-dark-500 uppercase tracking-wider block">Energy Logged</span>
              <h3 className="text-2xl font-black mt-2 text-slate-800 dark:text-white">{liveLog.energy.toFixed(4)} <span className="text-xs font-normal">kWh</span></h3>
              <span className="text-[10px] text-slate-400 dark:text-dark-500 mt-2 block">Accumulated total count</span>
            </div>
          </div>

          {/* Diagnostic Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Power output chart */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <h4 className="font-bold text-sm mb-6 flex items-center gap-2">
                <Zap size={16} className="text-green-500" />
                <span>Active Power Signature (Watts)</span>
              </h4>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-dark-800" />
                    <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} unit="W" />
                    <Tooltip contentStyle={{ borderRadius: 16 }} />
                    <Line type="monotone" dataKey="power" stroke="#22c55e" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Temperature chart */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <h4 className="font-bold text-sm mb-6 flex items-center gap-2">
                <Thermometer size={16} className="text-orange-500" />
                <span>Thermal Signature (°C)</span>
              </h4>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-dark-800" />
                    <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} unit="°C" />
                    <Tooltip contentStyle={{ borderRadius: 16 }} />
                    <Line type="monotone" dataKey="temp" stroke="#f97316" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveMonitoring;
