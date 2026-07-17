import React, { useState, useEffect } from 'react';
import { deviceService } from '../../services/api';
import { 
  Plus, Edit, Trash2, Cpu, MapPin, Zap, Info, Play, Pause, CircleAlert 
} from 'lucide-react';

const Devices = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ deviceName: '', deviceType: 'AC', location: '' });
  const [currentId, setCurrentId] = useState(null);

  const fetchDevices = async () => {
    try {
      const res = await deviceService.getDevices();
      if (res.success) {
        setDevices(res.data);
      }
    } catch (err) {
      setError(err.message || 'Could not load devices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await deviceService.addDevice(formData);
      if (res.success) {
        setShowAddModal(false);
        setFormData({ deviceName: '', deviceType: 'AC', location: '' });
        fetchDevices();
      }
    } catch (err) {
      setError(err.message || 'Failed to add device');
    }
  };

  const handleEditInit = (device) => {
    setCurrentId(device.id);
    setFormData({
      deviceName: device.deviceName,
      deviceType: device.deviceType,
      location: device.location
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await deviceService.updateDevice(currentId, formData);
      if (res.success) {
        setShowEditModal(false);
        setFormData({ deviceName: '', deviceType: 'AC', location: '' });
        setCurrentId(null);
        fetchDevices();
      }
    } catch (err) {
      setError(err.message || 'Failed to update device');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this device? This will also remove its energy log history.')) {
      return;
    }
    setError('');
    try {
      const res = await deviceService.deleteDevice(id);
      if (res.success) {
        fetchDevices();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete device');
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-48 bg-slate-200 dark:bg-dark-800 rounded-3xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Configure IoT Devices</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Configure virtual devices to begin simulated feeds.</p>
        </div>
        <button
          onClick={() => {
            setFormData({ deviceName: '', deviceType: 'AC', location: '' });
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-semibold shadow-md shadow-green-500/10 hover:shadow-green-500/20 transition-all"
        >
          <Plus size={18} />
          <span>Add New Device</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of Devices */}
      {devices.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 border border-slate-200/50 dark:border-dark-800/50">
          <Cpu size={48} className="mx-auto text-slate-300 dark:text-dark-700" />
          <h3 className="text-lg font-bold">No Configured Devices Found</h3>
          <p className="text-slate-400 dark:text-dark-500 max-w-sm mx-auto text-sm">Add appliances (AC, Light, Water Pump) to start generating simulated telemetry logs.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 text-white text-xs font-semibold rounded-xl"
          >
            Create My First Device
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map((dev) => (
            <div key={dev.id} className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 relative flex flex-col justify-between">
              {/* Online/Offline indicator */}
              <span className={`
                absolute top-4 right-4 px-2 py-0.5 rounded-full text-[10px] font-bold border
                ${dev.status === 'Running' 
                  ? 'bg-green-500/10 text-green-500 border-green-500/20 animate-pulse' 
                  : dev.status === 'Auto Disabled'
                    ? 'bg-red-500/10 text-red-500 border-red-500/20 animate-pulse'
                    : 'bg-slate-500/10 text-slate-400 border-slate-500/25'}
              `}>
                {dev.status}
              </span>

              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-green-500/10 text-green-500 rounded-2xl">
                    <Cpu size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base truncate pr-16">{dev.deviceName}</h3>
                    <span className="text-xs text-slate-400 dark:text-dark-500">{dev.deviceType}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs py-3 border-y border-slate-100 dark:border-dark-800/60 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1"><MapPin size={12} /> Location</span>
                    <span className="font-semibold">{dev.location}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1"><Zap size={12} /> Active Load</span>
                    <span className="font-semibold">{dev.power.toFixed(1)} W</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1"><Info size={12} /> Total Consumption</span>
                    <span className="font-semibold text-green-500">{dev.energy.toFixed(3)} kWh</span>
                  </div>
                </div>
              </div>

              {/* Actions footer */}
              <div className="flex items-center gap-2 justify-end">
                {dev.status === 'Running' ? (
                  <button
                    onClick={async () => {
                      try {
                        await deviceService.stopMonitoring(dev.id);
                        fetchDevices();
                      } catch (err) {
                        setError('Failed to stop telemetry');
                      }
                    }}
                    className="p-2 bg-yellow-500/10 hover:bg-yellow-500 hover:text-white rounded-xl text-yellow-600 transition-all"
                    title="Stop monitoring"
                  >
                    <Pause size={14} />
                  </button>
                ) : (
                  <button
                    onClick={async () => {
                      try {
                        await deviceService.startMonitoring(dev.id);
                        fetchDevices();
                      } catch (err) {
                        setError('Failed to start telemetry');
                      }
                    }}
                    className="p-2 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white rounded-xl text-emerald-600 transition-all"
                    title="Start monitoring"
                  >
                    <Play size={14} />
                  </button>
                )}
                <button
                  onClick={() => handleEditInit(dev)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-dark-900 dark:hover:bg-dark-850 rounded-xl text-slate-600 dark:text-dark-300 transition-colors"
                  title="Edit config"
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={() => handleDelete(dev.id)}
                  className="p-2 bg-red-500/10 hover:bg-red-500 hover:text-white rounded-xl text-red-500 transition-all"
                  title="Delete device"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Device Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-900 border border-slate-200/50 dark:border-dark-800/50 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-xl font-bold mb-4">Add Device</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Device Name</label>
                <input
                  type="text"
                  required
                  value={formData.deviceName}
                  onChange={(e) => setFormData({ ...formData, deviceName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                  placeholder="Living Room AC"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Device Type</label>
                <select
                  value={formData.deviceType}
                  onChange={(e) => setFormData({ ...formData, deviceType: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                >
                  {['AC', 'Fan', 'Motor', 'Light', 'Generator', 'Pump', 'Solar Panel'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Location</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                  placeholder="Living Room"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-dark-800 dark:hover:bg-dark-750 text-slate-700 dark:text-dark-200 font-semibold rounded-xl text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl text-sm shadow-sm transition-colors"
                >
                  Add Appliance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Device Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-900 border border-slate-200/50 dark:border-dark-800/50 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-xl font-bold mb-4">Edit Device Configuration</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Device Name</label>
                <input
                  type="text"
                  required
                  value={formData.deviceName}
                  onChange={(e) => setFormData({ ...formData, deviceName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Device Type</label>
                <select
                  value={formData.deviceType}
                  onChange={(e) => setFormData({ ...formData, deviceType: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                >
                  {['AC', 'Fan', 'Motor', 'Light', 'Generator', 'Pump', 'Solar Panel'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Location</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setCurrentId(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-dark-800 dark:hover:bg-dark-750 text-slate-700 dark:text-dark-200 font-semibold rounded-xl text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl text-sm shadow-sm transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Devices;
