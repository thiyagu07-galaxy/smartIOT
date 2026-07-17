import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/api';
import { 
  Sliders, Bell, Laptop, Save, CircleCheck, Zap, Thermometer, ShieldAlert 
} from 'lucide-react';

const Settings = () => {
  const { darkMode, toggleDarkMode } = useAuth();
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [thresholds, setThresholds] = useState({
    maxPower: 1000,
    maxTemp: 45,
    maxVoltage: 250
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await userService.getProfile();
        if (res.success && res.data) {
          setThresholds({
            maxPower: res.data.maxPower !== null ? res.data.maxPower : 1000,
            maxTemp: res.data.maxTemp !== null ? res.data.maxTemp : 45,
            maxVoltage: res.data.maxVoltage !== null ? res.data.maxVoltage : 250
          });
        }
      } catch (err) {
        console.error("Failed to load user settings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await userService.updateSettings({
        maxPower: thresholds.maxPower,
        maxTemp: thresholds.maxTemp,
        maxVoltage: thresholds.maxVoltage
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save user settings:", err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-dark-800 rounded-2xl w-3/4" />
        <div className="h-8 bg-slate-200 dark:bg-dark-800 rounded-2xl w-1/2" />
        <div className="h-64 bg-slate-200 dark:bg-dark-800 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Appliance Threshold & System Settings</h1>
        <p className="text-sm text-slate-400 dark:text-dark-500">Configure safety margins and global system triggers.</p>
      </div>

      {success && (
        <div className="p-4 bg-green-500/10 text-green-500 rounded-2xl text-sm border border-green-500/15 flex items-center gap-2">
          <CircleCheck size={16} />
          <span>Local warning thresholds updated!</span>
        </div>
      )}

      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Threshold Sliders */}
          <div className="space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-3">
              <Sliders size={18} className="text-green-500" />
              <span>Simulation Trigger Parameters</span>
            </h3>

            {/* Power threshold slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500 dark:text-dark-450 flex items-center gap-1"><Zap size={14} /> Peak Power Threshold</span>
                <span className="font-bold text-green-500">{thresholds.maxPower} W</span>
              </div>
              <input
                type="range"
                min="500"
                max="2500"
                step="50"
                value={thresholds.maxPower}
                onChange={(e) => setThresholds({ ...thresholds, maxPower: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 dark:bg-dark-850 rounded-lg appearance-none cursor-pointer accent-green-500"
              />
              <span className="text-[10px] text-slate-400 dark:text-dark-500 block">Raises a 'High Power Alert' if a device log power value exceeds this limit.</span>
            </div>

            {/* Temp threshold slider */}
            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500 dark:text-dark-450 flex items-center gap-1"><Thermometer size={14} /> Core Thermal Limit</span>
                <span className="font-bold text-orange-500">{thresholds.maxTemp} °C</span>
              </div>
              <input
                type="range"
                min="35"
                max="80"
                step="1"
                value={thresholds.maxTemp}
                onChange={(e) => setThresholds({ ...thresholds, maxTemp: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 dark:bg-dark-850 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
              <span className="text-[10px] text-slate-400 dark:text-dark-500 block">Raises an 'Over Heating' alert if a device log temperature exceeds this limit.</span>
            </div>

            {/* Voltage threshold slider */}
            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500 dark:text-dark-450 flex items-center gap-1"><ShieldAlert size={14} /> Overvoltage Trigger</span>
                <span className="font-bold text-blue-500">{thresholds.maxVoltage} V</span>
              </div>
              <input
                type="range"
                min="230"
                max="280"
                step="2"
                value={thresholds.maxVoltage}
                onChange={(e) => setThresholds({ ...thresholds, maxVoltage: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 dark:bg-dark-850 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <span className="text-[10px] text-slate-400 dark:text-dark-500 block">Raises a 'High Voltage Alert' if grid input voltage exceeds this limit.</span>
            </div>
          </div>

          {/* Theme custom toggler */}
          <div className="pt-4 border-t border-slate-100 dark:border-dark-800 space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-3">
              <Laptop size={18} className="text-blue-500" />
              <span>Theme Controls</span>
            </h3>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-dark-450 block">Force Dark Mode</span>
                <span className="text-[10px] text-slate-400 dark:text-dark-500">Toggles application style palette to sleek dark profiles.</span>
              </div>
              <button
                type="button"
                onClick={toggleDarkMode}
                className={`
                  w-11 h-6 flex items-center rounded-full p-1 transition-all duration-300
                  ${darkMode ? 'bg-green-500' : 'bg-slate-350 dark:bg-dark-800'}
                `}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${darkMode ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-2xl transition-all shadow-md shadow-green-500/10"
          >
            <Save size={16} />
            <span>Save Threshold Settings</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
