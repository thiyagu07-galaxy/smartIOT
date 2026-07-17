import React, { useState, useEffect } from 'react';
import { reportService } from '../../services/api';
import { 
  FileSpreadsheet, FileDown, Download, Calendar, CircleAlert
} from 'lucide-react';
import { 
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  PieChart, Pie, Cell, AreaChart, Area, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { exportReportsToCSV, exportReportsToExcel, exportReportsToPDF } from '../../utils/exportUtils';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('daily'); // daily, weekly, monthly
  const [viewMode, setViewMode] = useState('table'); // table, analytics

  const fetchReports = async () => {
    setLoading(true);
    try {
      let res;
      if (activeTab === 'daily') {
        res = await reportService.getDailyReports();
      } else if (activeTab === 'weekly') {
        res = await reportService.getWeeklyReports();
      } else {
        res = await reportService.getMonthlyReports();
      }
      if (res.success) {
        setReports(res.data);
      }
    } catch (err) {
      setError('Could not load reports list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [activeTab]);

  const handleExportCSV = () => {
    if (!reports.length) return;
    const filename = `energy_report_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`;
    exportReportsToCSV(reports, filename);
  };

  const handleExportExcel = () => {
    if (!reports.length) return;
    const filename = `energy_report_${activeTab}_${new Date().toISOString().slice(0, 10)}.xls`;
    exportReportsToExcel(reports, filename);
  };

  const handleExportPDF = () => {
    if (!reports.length) return;
    const filename = `energy_report_${activeTab}_${new Date().toISOString().slice(0, 10)}.pdf`;
    exportReportsToPDF(reports, filename, 'EnergyPulse - Consolidated Energy Report', `Aggregation Level: ${activeTab.toUpperCase()} | Generated: ${new Date().toLocaleString()}`);
  };

  // Analytics Chart Data Preparation
  const chartBarData = reports.map(rep => ({
    name: rep.device.deviceName,
    daily: Math.round(rep.dailyUsage * 100) / 100,
    weekly: Math.round(rep.weeklyUsage * 10) / 10,
    monthly: Math.round(rep.monthlyUsage * 10) / 10,
  }));

  const pieData = reports.map(rep => ({
    name: rep.device.deviceName,
    value: Math.round(rep.dailyUsage * 100) / 100,
  }));

  // Radar Data showing multi-variable telemetry simulation comparison
  const radarData = reports.map(rep => ({
    subject: rep.device.deviceName,
    EnergyLoad: Math.round(rep.dailyUsage * 10),
    UptimeRatio: rep.device.status === 'Running' ? 95 : 10,
    HealthScore: rep.device.healthScore || 98
  }));

  // Gauge Meter Construction: Pie chart representation of power grids
  const gaugeData = [
    { name: 'Efficiency', value: 82, color: '#10b981' },
    { name: 'Loss', value: 18, color: '#f3f4f6' }
  ];

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Grid Analytics & Exporting</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Synthesize telemetry logs, inspect heat curves, and export certificates.</p>
        </div>

        <div className="flex items-center gap-2">
          {/* CSV Export */}
          <button
            onClick={handleExportCSV}
            disabled={reports.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-dark-900 dark:hover:bg-dark-850 disabled:opacity-50 text-slate-700 dark:text-dark-200 rounded-xl text-xs font-semibold transition-colors"
            title="Download CSV"
          >
            <FileSpreadsheet size={14} />
            <span>CSV</span>
          </button>
          
          {/* Excel Export */}
          <button
            onClick={handleExportExcel}
            disabled={reports.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-dark-900 dark:hover:bg-dark-850 disabled:opacity-50 text-slate-700 dark:text-dark-200 rounded-xl text-xs font-semibold transition-colors"
            title="Download Excel"
          >
            <FileDown size={14} />
            <span>Excel</span>
          </button>

          {/* PDF Export */}
          <button
            onClick={handleExportPDF}
            disabled={reports.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm"
            title="Download PDF"
          >
            <Download size={14} />
            <span>PDF Certificate</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Control selectors: Tabs, View mode */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Aggregation Type tabs */}
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-dark-900/60 border border-slate-200/20 rounded-2xl max-w-sm">
          {['daily', 'weekly', 'monthly'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                flex-grow px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all
                ${activeTab === tab 
                  ? 'bg-white dark:bg-dark-800 text-emerald-500 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}
              `}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* View Mode Toggle */}
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-dark-900/60 border border-slate-200/20 rounded-2xl max-w-xs">
          <button
            onClick={() => setViewMode('table')}
            className={`
              px-4 py-2 rounded-xl text-xs font-semibold transition-all
              ${viewMode === 'table' 
                ? 'bg-white dark:bg-dark-800 text-blue-500 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}
            `}
          >
            Data Matrix
          </button>
          <button
            onClick={() => setViewMode('analytics')}
            className={`
              px-4 py-2 rounded-xl text-xs font-semibold transition-all
              ${viewMode === 'analytics' 
                ? 'bg-white dark:bg-dark-800 text-blue-500 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}
            `}
          >
            Advanced Analytics
          </button>
        </div>
      </div>

      {/* Main View rendering */}
      {loading ? (
        <div className="p-12 text-center animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-slate-200 dark:bg-dark-800 rounded-lg" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 border border-slate-200/50 dark:border-dark-800/50 rounded-3xl">
          <Calendar size={48} className="mx-auto mb-4 text-slate-350 dark:text-dark-750" />
          <h3 className="font-bold mb-1">No telemetry compiled yet</h3>
          <p className="text-xs">Once active devices execute simulation updates, data curves appear here.</p>
        </div>
      ) : viewMode === 'table' ? (
        /* Data Table Matrix */
        <div className="glass-panel rounded-3xl border border-slate-200/50 dark:border-dark-800/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-dark-800 text-slate-400 dark:text-dark-500 uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Report ID</th>
                  <th className="px-6 py-4">Device Name</th>
                  <th className="px-6 py-4">Device Type</th>
                  <th className="px-6 py-4">Generated Date</th>
                  <th className="px-6 py-4">Daily Usage</th>
                  <th className="px-6 py-4">Weekly Usage</th>
                  <th className="px-6 py-4">Monthly Usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-800">
                {reports.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-500">#{rep.id}</td>
                    <td className="px-6 py-4 font-semibold">{rep.device.deviceName}</td>
                    <td className="px-6 py-4">{rep.device.deviceType}</td>
                    <td className="px-6 py-4 text-slate-400">{rep.generatedDate}</td>
                    <td className="px-6 py-4 text-green-500 font-semibold">{rep.dailyUsage.toFixed(4)} kWh</td>
                    <td className="px-6 py-4 text-blue-500 font-semibold">{rep.weeklyUsage.toFixed(4)} kWh</td>
                    <td className="px-6 py-4 text-purple-500 font-semibold">{rep.monthlyUsage.toFixed(4)} kWh</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Advanced Analytics dashboard layout containing Radar, Donut, Area, and Gauge charts */
        <div className="space-y-6 animate-scale-in">
          
          {/* Upper charts grid: Area Chart & Radar comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Area Curve load usage chart */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <h4 className="font-bold text-sm text-slate-700 dark:text-white mb-4">Energy Curve (Area Chart)</h4>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartBarData}>
                    <defs>
                      <linearGradient id="colorReport" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-dark-800" />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                    <YAxis unit=" kWh" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ borderRadius: 16 }} />
                    <Area name="Energy (kWh)" type="monotone" dataKey="daily" stroke="#3b82f6" fillOpacity={1} fill="url(#colorReport)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Radar Comparison Chart for multi-variables */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <h4 className="font-bold text-sm text-slate-700 dark:text-white mb-4">Multi-Variable Performance (Radar Chart)</h4>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="#e2e8f0" className="dark:stroke-dark-800" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                    <Radar name="Energy Load x10" dataKey="EnergyLoad" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                    <Radar name="Uptime Ratio %" dataKey="UptimeRatio" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                    <Radar name="Health Score %" dataKey="HealthScore" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                    <Tooltip contentStyle={{ borderRadius: 16 }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Lower charts grid: Donut chart & Gauge Meter */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Donut Chart: Device Load Allocation */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
              <h4 className="font-bold text-sm text-slate-700 dark:text-white mb-4">Device Contribution (Donut Chart)</h4>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip unit=" kWh" contentStyle={{ borderRadius: 16 }} />
                    <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gauge Meter: Overall efficiency rating */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-dark-800/50 flex flex-col justify-between items-center text-center">
              <h4 className="font-bold text-sm text-slate-700 dark:text-white mb-2">Overall Grid Efficiency (Gauge)</h4>
              
              <div className="relative w-44 h-28 overflow-hidden flex items-center justify-center">
                <ResponsiveContainer width="100%" height="200%" className="absolute -bottom-16">
                  <PieChart>
                    <Pie
                      data={gaugeData}
                      cx="50%"
                      cy="50%"
                      startAngle={180}
                      endAngle={0}
                      innerRadius={55}
                      outerRadius={70}
                      dataKey="value"
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#e5e7eb" className="dark:fill-dark-800" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute bottom-2 flex flex-col items-center">
                  <span className="text-2xl font-black text-slate-800 dark:text-white">82%</span>
                  <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Optimized</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-450 mt-2">
                Loss factors (18%) relate directly to basement motor load imbalances.
              </div>
            </div>
          </div>

          {/* Energy Certificates Mock section */}
          <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 p-6 rounded-3xl border border-emerald-500/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="font-black text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <span>🌱</span>
                <span>Monthly Energy Saving Award Certifications</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-dark-400 mt-1">Congratulations! Your registered consumer node successfully reduced overall grid baseline footprint by 18% this month.</p>
            </div>
            <button 
              onClick={handleExportPDF}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-sm whitespace-nowrap"
            >
              Get Certificate PDF
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default Reports;
