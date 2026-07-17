import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Sliders, Laptop, Save, CircleCheck, Zap, Thermometer, ShieldAlert } from 'lucide-react';

const Settings = () => {
  const { darkMode, toggleDarkMode } = useAuth();
  const [success, setSuccess] = useState(false);
  const [thresholds, setThresholds] = useState({
    maxPower: 1000,
    maxTemp: 45,
    maxVoltage: 250,
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">System Threshold Settings</h1>
        <p className="text-sm text-slate-400 dark:text-dark-500">Configure global alert trigger parameters and display preferences.</p>
      </div>

      {success && (
        <div className="p-4 bg-green-500/10 text-green-500 rounded-2xl text-sm border border-green-500/15 flex items-center gap-2">
          <CircleCheck size={16} />
          <span>System settings saved successfully!</span>
        </div>
      )}

      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-3">
              <Sliders size={18} className="text-blue-600" />
              <span>Global Alert Thresholds</span>
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500 dark:text-dark-450 flex items-center gap-1"><Zap size={14} /> Peak Power Threshold</span>
                <span className="font-bold text-blue-600">{thresholds.maxPower} W</span>
              </div>
              <input
                type="range" min="500" max="3000" step="50"
                value={thresholds.maxPower}
                onChange={(e) => setThresholds({ ...thresholds, maxPower: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 dark:bg-dark-850 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-[10px] text-slate-400 dark:text-dark-500 block">Triggers a 'High Power Alert' when any device exceeds this wattage.</span>
            </div>

            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500 dark:text-dark-450 flex items-center gap-1"><Thermometer size={14} /> Core Thermal Limit</span>
                <span className="font-bold text-orange-500">{thresholds.maxTemp} °C</span>
              </div>
              <input
                type="range" min="35" max="80" step="1"
                value={thresholds.maxTemp}
                onChange={(e) => setThresholds({ ...thresholds, maxTemp: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 dark:bg-dark-850 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
              <span className="text-[10px] text-slate-400 dark:text-dark-500 block">Triggers an 'Over Heating' alert when temperature exceeds this limit.</span>
            </div>

            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500 dark:text-dark-450 flex items-center gap-1"><ShieldAlert size={14} /> Overvoltage Trigger</span>
                <span className="font-bold text-purple-500">{thresholds.maxVoltage} V</span>
              </div>
              <input
                type="range" min="230" max="280" step="2"
                value={thresholds.maxVoltage}
                onChange={(e) => setThresholds({ ...thresholds, maxVoltage: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 dark:bg-dark-850 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <span className="text-[10px] text-slate-400 dark:text-dark-500 block">Triggers a 'High Voltage Alert' when grid voltage exceeds this limit.</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-dark-800 space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-3">
              <Laptop size={18} className="text-blue-600" />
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
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-all duration-300 ${darkMode ? 'bg-blue-600' : 'bg-slate-350 dark:bg-dark-800'}`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${darkMode ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition-all shadow-md shadow-blue-500/10"
          >
            <Save size={16} />
            <span>Save Settings</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
