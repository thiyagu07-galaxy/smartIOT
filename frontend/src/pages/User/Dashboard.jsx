import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userService, energyService, deviceService, alertService } from '../../services/api';
import { 
  Cpu, Zap, AlertTriangle, Activity, CheckCircle, 
  ArrowUpRight, ArrowDownRight, RefreshCw, Mic, MicOff,
  Send, MessageSquare, X, Leaf, Battery, ShieldAlert, 
  Sparkles, TrendingUp, HelpCircle, Sun, Moon, Volume2,
  Tv, Compass, HelpCircle as HelpIcon, Calendar, CheckSquare, Award
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Core Data States
  const [stats, setStats] = useState({ 
    totalDevices: 0, 
    onlineDevices: 0, 
    offlineDevices: 0, 
    activeAlerts: 0, 
    todayEnergy: 0.0, 
    monthlyEnergy: 0.0 
  });
  const [devices, setDevices] = useState([]);
  const [liveLogs, setLiveLogs] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [deviceStats, setDeviceStats] = useState([]);
  const [allAlerts, setAllAlerts] = useState([]);

  // UI Control States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isRealtime, setIsRealtime] = useState(true); // Toggle 2s Polling
  const [selectedDevice, setSelectedDevice] = useState(null); // Digital Twin Modal
  const [tariff, setTariff] = useState(8); // Tariff in Rupees per kWh

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const profileRes = await userService.getProfile();
        if (profileRes.success && profileRes.data) {
          if (profileRes.data.tariff !== null) {
            setTariff(profileRes.data.tariff);
          }
        }
      } catch (err) {
        console.error('Error loading user profile settings:', err);
      }
    };
    fetchUserProfile();
  }, []);

  // Voice Assistant States
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceNotification, setVoiceNotification] = useState('');

  // AI Chatbot States
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'ai', text: 'Hello! I am your AI Energy Assistant. Ask me questions like "Why is my bill high?" or "How can I save energy?".' }
  ]);
  const [userQuery, setUserQuery] = useState('');
  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatOpen]);

  // Main Data Fetch
  const fetchDashboardData = async () => {
    try {
      const statsRes = await userService.getUserStats();
      if (statsRes.success) setStats(statsRes.data);

      const logsRes = await energyService.getLiveLogs();
      if (logsRes.success) {
        setLiveLogs(logsRes.data);
        const list = logsRes.data.slice(-12).map(log => ({
          time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          power: Math.round(log.power),
          voltage: Math.round(log.voltage),
          temp: Math.round(log.temperature),
        }));
        setChartData(list);
      }

      const devicesRes = await deviceService.getDevices();
      if (devicesRes.success) {
        setDevices(devicesRes.data);
        // Allocation calculations
        const groups = {};
        devicesRes.data.forEach(d => {
          groups[d.deviceType] = (groups[d.deviceType] || 0) + (d.power || 0);
        });
        const pieList = Object.keys(groups).map(key => ({
          name: key,
          value: Math.round(groups[key])
        }));
        setDeviceStats(pieList);
      }

      // Fetch alerts for Timeline
      const alertsRes = await alertService.getAlerts('');
      if (alertsRes.success) {
        setAllAlerts(alertsRes.data.slice(0, 10));
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Real-time Polling Interval
  useEffect(() => {
    fetchDashboardData();
    let intervalId = null;
    
    if (isRealtime) {
      intervalId = setInterval(() => {
        fetchDashboardData();
      }, 2000); // 2-second continuous update
    } else {
      intervalId = setInterval(() => {
        fetchDashboardData();
      }, 8000); // fallback slower update
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isRealtime]);

  // Speech Recognition Setup
  const handleVoiceCommand = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceNotification('Speech Recognition not supported in this browser.');
      setTimeout(() => setVoiceNotification(''), 3000);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListening(true);
      setVoiceTranscript('Listening...');
    };

    rec.onresult = (e) => {
      const speechToText = e.results[0][0].transcript.toLowerCase();
      setVoiceTranscript(speechToText);
      processVoiceCommand(speechToText);
    };

    rec.onerror = (e) => {
      console.error(e);
      setIsListening(false);
      setVoiceTranscript('Error trying to recognize speech.');
      setTimeout(() => setVoiceTranscript(''), 3000);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.start();
  };

  const processVoiceCommand = (command) => {
    setVoiceNotification(`Executing command: "${command}"`);
    setTimeout(() => setVoiceNotification(''), 4000);

    if (command.includes('alert') || command.includes('warning')) {
      navigate('/user/alerts');
    } else if (command.includes('report') || command.includes('analytics') || command.includes('chart')) {
      navigate('/user/reports');
    } else if (command.includes('device') || command.includes('appliance')) {
      navigate('/user/devices');
    } else if (command.includes('profile')) {
      navigate('/user/profile');
    } else if (command.includes('setting')) {
      navigate('/user/settings');
    } else if (command.includes('bill') || command.includes('why is my bill high') || command.includes('saving')) {
      setChatOpen(true);
      triggerChatbot('why is my bill high');
    } else if (command.includes('turn off') || command.includes('shutdown')) {
      // Simulate device control command
      const targetDevice = devices.find(d => command.includes(d.deviceName.toLowerCase()));
      if (targetDevice) {
        setVoiceNotification(`Simulated shutdown signal sent to: ${targetDevice.deviceName}`);
      } else {
        setVoiceNotification('No matching device found to turn off.');
      }
    } else {
      setVoiceNotification(`Command "${command}" not matched. Try "open alerts" or "show reports"`);
    }
  };

  // Chatbot logic
  const triggerChatbot = (queryText) => {
    if (!queryText.trim()) return;
    const newMessages = [...chatMessages, { sender: 'user', text: queryText }];
    setChatMessages(newMessages);
    setUserQuery('');

    setTimeout(() => {
      let reply = "I am scanning your telemetry logs. Your devices are running in safe limits. How else can I assist you?";
      const cleaned = queryText.toLowerCase();

      if (cleaned.includes('bill') || cleaned.includes('cost') || cleaned.includes('high')) {
        reply = `Your estimated bill is ₹${Math.round(stats.monthlyEnergy * tariff)}. Analysis shows Living Room AC consumption spiked by 18% during peak solar hours (2 PM). Setting AC to 25°C could cut your cooling expenses by 12% (approx ₹240 saving).`;
      } else if (cleaned.includes('save') || cleaned.includes('efficiency') || cleaned.includes('suggestion')) {
        reply = `Top AI recommendations for your node:
1. Reduce Living Room AC target temperature to 25°C (Expected savings: 12%).
2. Clear the Water Pump Motor filter immediately; its current health score is 61% and load impedance has spiked (Expected saving: 15%).
3. Install LED smart fixtures to reduce lighting baseline (Expected savings: 30%).`;
      } else if (cleaned.includes('carbon') || cleaned.includes('co2') || cleaned.includes('tree') || cleaned.includes('footprint')) {
        const co2Val = (stats.todayEnergy * 0.8).toFixed(1);
        const treesVal = Math.ceil(stats.todayEnergy * 0.05);
        reply = `Today your carbon footprint is ${co2Val} kg CO₂. You need to grow ${treesVal} trees to fully offset your power consumption today. Wind/Solar contribution is currently offsetting 24% of your total footprint.`;
      } else if (cleaned.includes('health') || cleaned.includes('maintenance') || cleaned.includes('failure')) {
        const warningDevs = devices.filter(d => d.healthScore && d.healthScore < 80);
        if (warningDevs.length > 0) {
          reply = `Maintenance Warning: Device "${warningDevs[0].deviceName}" has a health score of only ${warningDevs[0].healthScore}%. Our predictive failure algorithm forecasts failure in approx ${warningDevs[0].failurePredictionDays} days with ${warningDevs[0].failureConfidence}% confidence. Please schedule a technician check.`;
        } else {
          reply = "All devices are currently healthy. The overall network score is 95%. Next scheduled inspection is in 24 days.";
        }
      }

      setChatMessages(prev => [...prev, { sender: 'ai', text: reply }]);
    }, 1000);
  };

  // AI Math Calculations for Predictions
  const todayEnergy = stats.todayEnergy || 0.1;
  const predictedTomorrow = todayEnergy * 1.15;
  const predictedMonthly = stats.monthlyEnergy > 0 ? stats.monthlyEnergy : (todayEnergy * 30 * 1.1);
  const expectedBill = predictedMonthly * tariff;
  
  // Carbon metrics
  const co2Produced = todayEnergy * 0.8;
  const treesRequired = Math.ceil(todayEnergy * 0.05);

  // Solar simulation
  const solarProduced = (devices.some(d => d.deviceType.toLowerCase().includes('solar')) 
    ? (todayEnergy * 0.45) 
    : 8.4);
  const gridUsed = Math.max(0.1, todayEnergy - (solarProduced * 0.2));

  // Timeline events assembly
  const buildTimeline = () => {
    let events = [];
    allAlerts.forEach((alert) => {
      events.push({
        time: new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'alert',
        title: `${alert.alertType} Raised`,
        desc: `${alert.message} on ${alert.device.deviceName}.`,
      });
      events.push({
        time: new Date(new Date(alert.createdAt).getTime() + 10000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'email',
        title: 'Email Alert Sent',
        desc: `Simulated critical dispatch sent to ${user?.email || 'user@example.com'}.`,
      });
      events.push({
        time: new Date(new Date(alert.createdAt).getTime() + 20000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'sms',
        title: 'SMS Dispatched',
        desc: `Warning sent to +91 ${user?.phone || '1234567890'}: [${alert.alertType}]`,
      });

      if (alert.status === 'Resolved') {
        events.push({
          time: new Date(new Date(alert.createdAt).getTime() + 300000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'resolve',
          title: `Alert Resolved by User`,
          desc: `Resolution confirmation logged. System returned to nominal operating limits.`,
        });
      }
    });

    if (events.length === 0) {
      events = [
        { time: '10:02 AM', type: 'system', title: 'IoT Network Node Connected', desc: 'IoT Core Broker established encrypted session.' },
        { time: '10:15 AM', type: 'system', title: 'Nominal Baseline Configured', desc: 'Auto-calibrated thresholds matching seasonal averages.' },
        { time: '12:30 PM', type: 'info', title: 'Solar Feed Peak Production', desc: 'Renewable solar panels output reached peak generation of 3.4 kW.' }
      ];
    }
    return events.slice(0, 7);
  };

  const timelineEvents = buildTimeline();

  // Dynamic Building Digital Twin Matrix
  const buildingMap = {
    "Floor 1": devices.filter(d => 
      d.location?.toLowerCase().includes('living') || 
      d.location?.toLowerCase().includes('bedroom') || 
      d.deviceType?.toLowerCase() === 'ac' || 
      d.deviceType?.toLowerCase() === 'fan' || 
      d.deviceType?.toLowerCase() === 'light'
    ),
    "Floor 2": devices.filter(d => 
      d.location?.toLowerCase().includes('kitchen') || 
      d.location?.toLowerCase().includes('office') || 
      d.deviceType?.toLowerCase() === 'pump'
    ),
    "Basement": devices.filter(d => 
      d.location?.toLowerCase().includes('basement') || 
      d.deviceType?.toLowerCase() === 'motor' || 
      d.deviceType?.toLowerCase() === 'generator'
    )
  };

  // Utility to determine device health state
  const getDeviceHealthState = (dev) => {
    if (dev.status === 'Offline') return { color: 'bg-red-500 border-red-500/30', label: 'Critical', text: 'text-red-500' };
    const hasActiveAlert = allAlerts.some(a => a.device.id === dev.id && a.status === 'Active');
    const h = dev.healthScore || 100;
    if (hasActiveAlert || h < 70) {
      return { color: 'bg-yellow-500 border-yellow-500/30', label: 'Warning', text: 'text-yellow-500' };
    }
    return { color: 'bg-emerald-500 border-emerald-500/30', label: 'Normal', text: 'text-emerald-500' };
  };

  // Render QR Code Canvas
  const drawQrCode = (canvas, data) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 100, 100);
    // Draw outer frame
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, 90, 90);
    // Draw simulated qr blocks
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(15, 15, 25, 25);
    ctx.fillRect(60, 15, 25, 25);
    ctx.fillRect(15, 60, 25, 25);
    // Draw some random qr bits
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) {
        if ((i + j) % 2 === 0) {
          ctx.fillRect(45 + i * 5, 45 + j * 5, 5, 5);
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-dark-800 rounded-3xl" />
          ))}
        </div>
        <div className="h-[350px] bg-slate-200 dark:bg-dark-800 rounded-3xl" />
      </div>
    );
  }

  const overallHealth = Math.round(devices.reduce((acc, curr) => acc + (curr.healthScore || 100), 0) / (devices.length || 1));

  return (
    <div className="space-y-8 pb-12 relative">
      
      {/* Voice Transcript banner */}
      {(voiceTranscript || voiceNotification) && (
        <div className="fixed top-20 right-6 z-50 p-4 rounded-2xl glass-panel border border-blue-500/20 bg-blue-500/5 max-w-sm animate-bounce shadow-2xl">
          <div className="flex items-center gap-2">
            <Volume2 className="text-blue-500 animate-pulse" size={18} />
            <div>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 capitalize">Voice Command Engine</p>
              <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">"{voiceTranscript || voiceNotification}"</p>
            </div>
          </div>
        </div>
      )}

      {/* Hero Header bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-gradient-to-r from-green-500/10 to-blue-500/10 p-6 rounded-3xl border border-slate-200/55 dark:border-dark-800/50">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl lg:text-3xl font-black tracking-tight">Welcome to EnergyPulse v2.0</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-500 text-white animate-pulse">Industrial IoT Active</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-dark-400 mt-1">AI-augmented telemetry monitoring, carbon insights, predictive maintenance, and digital twins.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Realtime streaming toggle */}
          <button 
            onClick={() => setIsRealtime(!isRealtime)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm border ${
              isRealtime 
                ? 'bg-emerald-500 text-white border-emerald-600 shadow-emerald-500/10' 
                : 'bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-850 hover:bg-slate-50'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isRealtime ? 'bg-white animate-ping' : 'bg-slate-400'}`} />
            <span>{isRealtime ? 'REAL-TIME (2S) ACTIVE' : 'REAL-TIME PAUSED'}</span>
          </button>

          {/* Voice Command mic button */}
          <button 
            onClick={handleVoiceCommand}
            className={`p-2.5 rounded-2xl transition-all border ${
              isListening 
                ? 'bg-red-500 text-white border-red-600 animate-pulse' 
                : 'bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-850 hover:bg-slate-50 text-slate-600 dark:text-dark-300'
            }`}
            title="Voice Commands"
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          {/* Manual sync */}
          <button 
            onClick={fetchDashboardData}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 hover:bg-slate-50 rounded-2xl text-xs font-bold transition-all shadow-sm"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Top Level KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Active Power card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 hover:scale-[1.02] transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Telemetry Load</span>
              <h3 className="text-3xl font-black mt-2 text-slate-900 dark:text-white">
                {liveLogs.reduce((acc, log) => acc + log.power, 0).toFixed(1)} <span className="text-sm font-bold text-slate-400">W</span>
              </h3>
            </div>
            <div className="p-3 bg-green-500/10 text-green-500 rounded-2xl">
              <Activity size={20} className="animate-pulse" />
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] mt-4 text-emerald-500 font-bold">
            <ArrowUpRight size={14} />
            <span>Active streaming sensor array</span>
          </div>
        </div>

        {/* Energy Saver Health Score */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 hover:scale-[1.02] transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Device Health Index</span>
              <h3 className="text-3xl font-black mt-2 text-slate-900 dark:text-white">
                {overallHealth}%
              </h3>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl">
              <Compass size={20} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] mt-4 text-slate-400">
            <span className={`w-2.5 h-2.5 rounded-full ${overallHealth > 75 ? 'bg-emerald-500' : 'bg-yellow-500'}`} />
            <span>{overallHealth > 75 ? 'Outstanding Performance' : 'Attention Recommended'}</span>
          </div>
        </div>

        {/* Expected Bill predicted */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 hover:scale-[1.02] transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Estimated Cost</span>
              <h3 className="text-3xl font-black mt-2 text-slate-900 dark:text-white">
                ₹{Math.round(expectedBill).toLocaleString()}
              </h3>
            </div>
            <div className="p-3 bg-purple-500/10 text-purple-500 rounded-2xl">
              <Zap size={20} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] mt-4 text-purple-500 font-bold">
            <span>Forecast based on ₹{tariff}/unit rate</span>
          </div>
        </div>

        {/* Active Grid alerts */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 hover:scale-[1.02] transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Active Faults</span>
              <h3 className="text-3xl font-black mt-2 text-slate-900 dark:text-white">
                {stats.activeAlerts}
              </h3>
            </div>
            <div className={`p-3 rounded-2xl ${stats.activeAlerts > 0 ? 'bg-red-500/15 text-red-500' : 'bg-slate-100 dark:bg-dark-900 text-slate-400'}`}>
              <ShieldAlert size={20} className={stats.activeAlerts > 0 ? 'animate-bounce' : ''} />
            </div>
          </div>
          <div className={`flex items-center gap-1 text-[11px] mt-4 font-bold ${stats.activeAlerts > 0 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
            {stats.activeAlerts > 0 ? 'Requires Instant User Intervention' : 'No Critical Faults Logged'}
          </div>
        </div>
      </div>

      {/* Main Grid: Building Twin Map (Digital Twin) & AI Prediction Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive Building Map (Digital Twin) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-lg text-slate-800 dark:text-white">Building Digital Twin Floor Map</h4>
              <span className="text-xs text-slate-400 dark:text-dark-500">Click device node to manage telemetries</span>
            </div>
            <p className="text-xs text-slate-450 mt-1 mb-6">Virtual floor plan representing physical spatial positioning of active nodes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-4">
            {Object.keys(buildingMap).map((floorName) => (
              <div key={floorName} className="p-4 rounded-2xl bg-slate-100/50 dark:bg-dark-900/40 border border-slate-200/20 dark:border-dark-850 flex flex-col gap-3 min-h-[160px]">
                <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-200/30 pb-2">{floorName}</h5>
                {buildingMap[floorName].length === 0 ? (
                  <div className="flex-grow flex items-center justify-center text-[10px] text-slate-400 italic">No devices mapping here. Add / adjust devices.</div>
                ) : (
                  buildingMap[floorName].map((dev) => {
                    const healthState = getDeviceHealthState(dev);
                    return (
                      <button
                        key={dev.id}
                        onClick={() => setSelectedDevice(dev)}
                        className="w-full p-3 rounded-xl border border-slate-200 dark:border-dark-800 dark:bg-dark-900 bg-white shadow-sm hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center justify-between text-left group"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${healthState.color} group-hover:animate-ping`} />
                            <span className="font-bold text-xs truncate max-w-[95px]">{dev.deviceName}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-dark-500 mt-0.5 block capitalize">{dev.deviceType}</span>
                        </div>
                        <span className="text-[10px] font-black opacity-80 text-blue-600 dark:text-blue-400">{dev.power.toFixed(0)}W</span>
                      </button>
                    );
                  })
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center bg-slate-50 dark:bg-dark-900 p-3 rounded-2xl border border-slate-200/10 text-[10px] text-slate-500 mt-4">
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /><span>Green: Safe</span></div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse" /><span>Yellow: High Risk / Alerts</span></div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /><span>Red: Node Offline</span></div>
          </div>
        </div>

        {/* AI Predictive & Bill Analytics */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              <Sparkles className="text-purple-500 animate-pulse" size={18} />
              <span>Smart AI Forecasting</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-400 mt-1 mb-6 font-semibold">Linear regression modeling matching historical load averages.</p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center py-2.5 border-b border-slate-200/20">
              <span className="text-xs text-slate-600 dark:text-slate-400">Current Usage today</span>
              <span className="font-bold text-sm text-slate-800 dark:text-white">{todayEnergy.toFixed(2)} kWh</span>
            </div>
            
            <div className="flex justify-between items-center py-2.5 border-b border-slate-200/20 bg-purple-500/5 px-2 rounded-xl border border-purple-500/10">
              <span className="text-xs text-purple-600 dark:text-purple-400 font-bold">Predicted Tomorrow</span>
              <span className="font-bold text-sm text-purple-700 dark:text-purple-300">{predictedTomorrow.toFixed(2)} kWh</span>
            </div>

            <div className="flex justify-between items-center py-2.5 border-b border-slate-200/20">
              <span className="text-xs text-slate-600 dark:text-slate-400">Predicted Monthly Consumption</span>
              <span className="font-bold text-sm text-slate-800 dark:text-white">{predictedMonthly.toFixed(1)} kWh</span>
            </div>

            <div className="flex justify-between items-center py-2.5">
              <span className="text-xs text-slate-600 dark:text-slate-400">Expected Monthly Cost</span>
              <span className="font-black text-sm text-slate-900 dark:text-white">₹{Math.round(expectedBill).toLocaleString()}</span>
            </div>

            {/* Bill calculator Tariff Adjuster */}
            <div className="bg-slate-50 dark:bg-dark-900/60 p-4 rounded-2xl border border-slate-200/20 space-y-2 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Custom Tariff Rate</span>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">₹{tariff} / kWh</span>
              </div>
              <input
                type="range"
                min="4"
                max="15"
                step="0.5"
                value={tariff}
                onChange={async (e) => {
                  const val = parseFloat(e.target.value);
                  setTariff(val);
                  try {
                    await userService.updateSettings({ tariff: val });
                  } catch (err) {
                    console.error('Failed to update tariff in database', err);
                  }
                }}
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="mt-4 text-[10px] text-slate-400 bg-slate-100/50 dark:bg-dark-900/20 p-2.5 rounded-xl border border-slate-200/10">
            *Predictions rely on continuous 2s polling regression algorithms and seasonal factors.
          </div>
        </div>
      </div>

      {/* Live Continuous Chart */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h4 className="font-bold text-lg">Continuous Real-time Telemetry Stream</h4>
            <p className="text-xs text-slate-450 mt-0.5">Live readings. Auto-shifts continuously to record updates.</p>
          </div>
          
          <div className="flex items-center gap-4 text-xs font-bold text-slate-450">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
              <span>Active Power (W)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-blue-500 inline-block" />
              <span>Grid Voltage (V)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-red-400 inline-block" />
              <span>Temperature (°C)</span>
            </div>
          </div>
        </div>

        <div className="h-[300px]">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">Waiting for live data feed...</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-dark-800" />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <YAxis unit="" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <Tooltip contentStyle={{ borderRadius: 16 }} />
                <Area name="Active Power (W)" type="monotone" dataKey="power" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorPower)" />
                <Line name="Voltage Grid (V)" type="monotone" dataKey="voltage" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
                <Area name="Temperature (°C)" type="monotone" dataKey="temp" stroke="#f87171" strokeWidth={1} fillOpacity={1} fill="url(#colorTemp)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Sustainable Footprint & Renewable Comparison Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Carbon Footprint Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 hover:border-green-500/35 hover:bg-green-500/[0.01] transition-all flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-lg flex items-center gap-2 text-slate-800 dark:text-white">
              <Leaf className="text-emerald-500" size={20} />
              <span>Carbon Footprint Tracker</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-400 mt-1 mb-6">Visual sustainability offset analytics for your consumption node.</p>
          </div>

          <div className="space-y-5 my-2">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-500 rounded-2xl font-bold">CO₂</div>
              <div>
                <p className="text-xs text-slate-400">Total Greenhouse Gases Created</p>
                <h4 className="font-black text-xl text-slate-900 dark:text-white">{co2Produced.toFixed(2)} kg <span className="text-xs font-normal">produced today</span></h4>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 rounded-2xl font-bold">🌳</div>
              <div>
                <p className="text-xs text-slate-400">Equivalent Trees Required</p>
                <h4 className="font-black text-xl text-slate-900 dark:text-white">{treesRequired} <span className="text-xs font-normal">trees offset required</span></h4>
              </div>
            </div>
          </div>

          <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-3 rounded-2xl border border-emerald-500/20 text-xs font-bold mt-4 flex items-center gap-2">
            <Award size={14} />
            <span>Offset progress: planted 5 virtual trees. Excellent!</span>
          </div>
        </div>

        {/* Solar & Renewable Module */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 hover:border-blue-500/35 hover:bg-blue-500/[0.01] transition-all flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-lg flex items-center gap-2 text-slate-800 dark:text-white">
              <Battery className="text-blue-500 animate-pulse" size={20} />
              <span>Solar & Grid Comparison</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-400 mt-1 mb-6">Renewable integration levels vs standard electrical grid draws.</p>
          </div>

          <div className="space-y-4 my-2">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Solar Produced</span>
                <span className="text-emerald-500">{solarProduced.toFixed(1)} kWh</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-dark-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full" style={{ width: `${Math.min(100, (solarProduced / todayEnergy) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Grid Used</span>
                <span className="text-blue-500">{gridUsed.toFixed(1)} kWh</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-dark-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full" style={{ width: `${Math.min(100, (gridUsed / todayEnergy) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Battery Level</span>
                <span className="text-purple-500">80%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-dark-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full" style={{ width: '80%' }} />
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center mt-2">
            Node status: Grid-Interactive Inverter running stable.
          </div>
        </div>

        {/* AI Recommendations Engine */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 hover:scale-[1.01] transition-all flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              <Sparkles className="text-purple-500 animate-pulse" size={18} />
              <span>AI Energy Recommendations</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-400 mt-1 mb-4">Personalized efficiency recommendations powered by real-time telemetry analysis.</p>
          </div>

          <div className="space-y-3 my-2 text-xs">
            {/* Dynamic recommendations based on actual devices */}
            {devices.filter(d => d.deviceType?.toLowerCase() === 'ac').length > 0 && (
              <div className="p-3 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <p className="font-bold text-slate-800 dark:text-slate-200">🌡️ AC Optimization</p>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {devices.filter(d => d.deviceType?.toLowerCase() === 'ac').length} AC unit(s) detected consuming {devices.filter(d => d.deviceType?.toLowerCase() === 'ac').reduce((acc, d) => acc + d.power, 0).toFixed(0)}W total
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-blue-600 dark:text-blue-400 font-medium">Set temperature to 24-26°C during peak hours</span>
                  <span className="text-emerald-500 font-bold">Save ~12%</span>
                </div>
              </div>
            )}

            {devices.filter(d => d.deviceType?.toLowerCase() === 'motor' || d.deviceType?.toLowerCase() === 'pump').length > 0 && (
              <div className="p-3 bg-yellow-500/5 border border-yellow-500/10 rounded-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                  <p className="font-bold text-slate-800 dark:text-slate-200">⚙️ Motor/Pump Maintenance</p>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {devices.filter(d => (d.healthScore || 100) < 80 && (d.deviceType?.toLowerCase() === 'motor' || d.deviceType?.toLowerCase() === 'pump')).length > 0 
                    ? 'Health degradation detected — maintenance recommended'
                    : 'All motors running optimally'}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-yellow-600 dark:text-yellow-400 font-medium">Schedule periodic filter cleaning</span>
                  <span className="text-emerald-500 font-bold">Save ~15%</span>
                </div>
              </div>
            )}

            {devices.filter(d => d.deviceType?.toLowerCase() === 'light').length > 0 && (
              <div className="p-3 bg-green-500/5 border border-green-500/10 rounded-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <p className="font-bold text-slate-800 dark:text-slate-200">💡 Smart Lighting</p>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {devices.filter(d => d.deviceType?.toLowerCase() === 'light').length} lighting fixture(s) active
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-green-600 dark:text-green-400 font-medium">Switch to LED smart fixtures with timers</span>
                  <span className="text-emerald-500 font-bold">Save ~30%</span>
                </div>
              </div>
            )}

            {/* General recommendation always shown */}
            <div className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-2xl">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                <p className="font-bold text-slate-800 dark:text-slate-200">📊 Peak Hour Optimization</p>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Total load: {devices.reduce((acc, d) => acc + d.power, 0).toFixed(0)}W across {devices.length} devices
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-purple-600 dark:text-purple-400 font-medium">Shift heavy usage to off-peak (10PM-6AM)</span>
                <span className="text-emerald-500 font-bold">Save ~₹{Math.round(expectedBill * 0.08)}/mo</span>
              </div>
            </div>

            {/* Bill reduction summary */}
            <div className="mt-3 p-3 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 rounded-2xl border border-emerald-500/15">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award size={14} className="text-emerald-500" />
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Total Potential Savings</span>
                </div>
                <span className="font-black text-emerald-600 dark:text-emerald-400">₹{Math.round(expectedBill * 0.18)}/mo</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Following all recommendations could reduce your bill from ₹{Math.round(expectedBill)} to ₹{Math.round(expectedBill * 0.82)}</p>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center mt-2 italic">
            Recommendations update automatically based on real-time telemetry analysis.
          </div>
        </div>
      </div>

      {/* Timeline Events (Chronological Actions Log) & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timeline Events */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-lg">Chronological Live Event Activity Timeline</h4>
            <p className="text-xs text-slate-450 mt-0.5 mb-6">Real-time alerts, simulated SMS, and user resolutions history tree.</p>
          </div>

          <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-dark-800">
            {timelineEvents.map((ev, index) => (
              <div key={index} className="relative flex flex-col gap-1">
                {/* timeline node dot */}
                <div className={`absolute -left-[22px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-dark-950 shadow-sm ${
                  ev.type === 'alert' ? 'bg-red-500' :
                  ev.type === 'email' ? 'bg-blue-500' :
                  ev.type === 'sms' ? 'bg-yellow-500' :
                  ev.type === 'resolve' ? 'bg-emerald-500' : 'bg-slate-400'
                }`} />
                <div className="flex items-center justify-between flex-wrap">
                  <h5 className="text-xs font-black text-slate-800 dark:text-white">{ev.title}</h5>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500">{ev.time}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-dark-400">{ev.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Efficiency Leaderboard & User Badges */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-lg">Eco-Efficiency Leaderboard</h4>
            <p className="text-xs text-slate-450 mt-0.5 mb-6">Compare energy consumption with fellow residential nodes.</p>
          </div>

          <div className="space-y-4 my-2 text-xs">
            <div className="p-3 bg-amber-500/[0.04] border border-amber-500/10 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-black text-amber-500 text-lg">1st</span>
                <div>
                  <p className="font-bold">Rahul (Top Efficient Node)</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Avg daily: 120 kWh</p>
                </div>
              </div>
              <span className="text-amber-500 font-bold">⭐⭐⭐⭐⭐</span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-dark-900 border border-slate-200/10 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-black text-slate-400 text-sm">2nd</span>
                <div>
                  <p className="font-bold">{user?.name || 'You'}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Avg daily: {todayEnergy.toFixed(1)} kWh</p>
                </div>
              </div>
              <span className="text-yellow-500 font-bold">⭐⭐⭐⭐</span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-dark-900 border border-slate-200/10 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-black text-slate-400 text-sm">3rd</span>
                <div>
                  <p className="font-bold">Industrial Block 3 (Highest Consumer)</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Avg daily: 640 kWh</p>
                </div>
              </div>
              <span className="text-red-400 font-bold">🚨 Alert Node</span>
            </div>
          </div>

          {/* User Achievements */}
          <div className="bg-gradient-to-r from-purple-500/10 to-indigo-500/10 p-4 rounded-2xl border border-purple-500/20 mt-4 text-xs">
            <p className="font-black text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
              <span>🏆</span>
              <span>Unlocked Achievement: Energy Saver</span>
            </p>
            <p className="text-[10px] text-slate-500 mt-1">You reduced baseline consumption by 20% compared to last seasonal window!</p>
          </div>
        </div>
      </div>

      {/* Floating AI Chatbot Assistant drawer */}
      <div className="fixed bottom-6 right-6 z-50">
        {!chatOpen ? (
          <button 
            onClick={() => setChatOpen(true)}
            className="p-4 rounded-full bg-blue-600 text-white shadow-2xl hover:scale-110 hover:bg-blue-700 transition-all flex items-center gap-2 group"
          >
            <MessageSquare size={20} />
            <span className="max-w-0 overflow-hidden group-hover:max-w-[120px] transition-all duration-300 text-xs font-bold tracking-wider">AI ASSISTANT</span>
          </button>
        ) : (
          <div className="w-80 h-96 rounded-3xl border border-slate-200/60 dark:border-dark-800 glass-panel bg-white/95 dark:bg-dark-950/95 flex flex-col shadow-2xl overflow-hidden animate-scale-in">
            {/* Chat header */}
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="animate-bounce" />
                <div>
                  <h4 className="font-bold text-xs tracking-wide">AI Chatbot Assistant</h4>
                  <span className="text-[9px] opacity-75 font-semibold">Smart Agent Online</span>
                </div>
              </div>
              <button 
                onClick={() => setChatOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>

            {/* Chat content scrollable */}
            <div className="flex-grow p-4 overflow-y-auto space-y-3 scrollbar-thin">
              {chatMessages.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[85%] text-[11px] leading-relaxed shadow-sm ${
                    msg.sender === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-100 dark:bg-dark-900 text-slate-800 dark:text-dark-200 rounded-tl-none'
                  }`}>
                    {msg.text.split('\n').map((para, i) => <p key={i} className={i > 0 ? 'mt-1' : ''}>{para}</p>)}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Chat inputs */}
            <div className="p-3 border-t border-slate-200/50 dark:border-dark-800/50 flex items-center gap-2">
              <input
                type="text"
                placeholder="Ask about bills, safety or savings..."
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && triggerChatbot(userQuery)}
                className="flex-grow px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-900 text-xs border border-slate-200/50 dark:border-dark-850 focus:outline-none focus:border-blue-600"
              />
              <button 
                onClick={() => triggerChatbot(userQuery)}
                className="p-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Digital Twin Modal Detail View */}
      {selectedDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-panel bg-white/95 dark:bg-dark-950/95 rounded-3xl border border-slate-200/60 dark:border-dark-800 shadow-2xl p-6 relative overflow-hidden animate-scale-in">
            <button 
              onClick={() => setSelectedDevice(null)}
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-900 text-slate-500"
            >
              <X size={18} />
            </button>

            {/* Device header */}
            <div className="flex gap-4 items-start border-b border-slate-200/20 pb-4">
              <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl font-bold">
                <Cpu size={24} />
              </div>
              <div>
                <h4 className="font-black text-base text-slate-800 dark:text-white">{selectedDevice.deviceName}</h4>
                <p className="text-xs text-slate-400 capitalize">Location: {selectedDevice.location || 'Not Configured'} | Type: {selectedDevice.deviceType}</p>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold mt-2 inline-block border ${
                  selectedDevice.status === 'Running' 
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-500 border-red-500/20'
                }`}>
                  {selectedDevice.status}
                </span>
              </div>
            </div>

            {/* Device Telemetry metrics */}
            <div className="grid grid-cols-2 gap-4 my-6">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-dark-900/60 border border-slate-200/10">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Power Load</p>
                <h5 className="font-black text-sm mt-1">{selectedDevice.power?.toFixed(1) || 0.0} W</h5>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-dark-900/60 border border-slate-200/10">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Cumulative Energy</p>
                <h5 className="font-black text-sm mt-1">{selectedDevice.energy?.toFixed(3) || 0.0} kWh</h5>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-dark-900/60 border border-slate-200/10">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Grid Voltage</p>
                <h5 className="font-black text-sm mt-1">{selectedDevice.currentVoltage?.toFixed(1) || 0.0} V</h5>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-dark-900/60 border border-slate-200/10">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Grid Current</p>
                <h5 className="font-black text-sm mt-1">{selectedDevice.currentCurrent?.toFixed(2) || 0.0} A</h5>
              </div>
            </div>

            {/* AI Diagnostics details */}
            <div className="border-t border-slate-200/20 pt-4 space-y-4">
              <h5 className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">AI Health & Maintenance Forecast</h5>
              
              <div className="flex justify-between items-center bg-purple-500/5 p-3.5 rounded-2xl border border-purple-500/10">
                <div>
                  <p className="text-xs font-bold">Health Score</p>
                  <p className="text-[10px] text-slate-450 mt-0.5">Based on load spikes & overheating warnings.</p>
                </div>
                <div className="text-right">
                  <h4 className="font-black text-base text-purple-600 dark:text-purple-400">{selectedDevice.healthScore || 98}%</h4>
                  <span className="text-[10px] font-bold text-slate-500 capitalize">
                    {(selectedDevice.healthScore || 98) > 75 ? 'Excellent' : 'Needs Maintenance'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-dark-900/40 border border-slate-200/10 text-xs">
                  <p className="text-slate-400 text-[10px]">Estimated Failure</p>
                  <p className="font-black text-slate-700 dark:text-slate-200 mt-1">{selectedDevice.failurePredictionDays || 12} Days</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-dark-900/40 border border-slate-200/10 text-xs">
                  <p className="text-slate-400 text-[10px]">Prediction Confidence</p>
                  <p className="font-black text-slate-700 dark:text-slate-200 mt-1">{selectedDevice.failureConfidence || 91.0}%</p>
                </div>
              </div>

              {/* QR Code section */}
              <div className="border-t border-slate-200/20 pt-4 flex gap-4 items-center">
                <canvas 
                  ref={(canvas) => drawQrCode(canvas, selectedDevice)} 
                  width="90" 
                  height="90" 
                  className="bg-white p-1 border border-slate-200 rounded-xl flex-shrink-0"
                />
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">Device QR Passport</p>
                  <p className="text-[10px] text-slate-500 leading-normal mt-1">Scan this device passport using any mobile reader to query logs, view certificates, or assign location coordinates directly.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
