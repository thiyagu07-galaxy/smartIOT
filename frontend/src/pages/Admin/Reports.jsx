import React, { useState, useEffect } from 'react';
import { reportService } from '../../services/api';
import { 
  FileSpreadsheet, Download, Calendar, Filter, CircleAlert, User 
} from 'lucide-react';
import { exportReportsToCSV, exportReportsToPDF } from '../../utils/exportUtils';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('daily'); // daily, weekly, monthly
  const [search, setSearch] = useState('');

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
      setError('Could not load system reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [activeTab]);

  const filtered = reports.filter(r => 
    r.device.deviceName.toLowerCase().includes(search.toLowerCase()) ||
    r.device.user.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleExportCSV = () => {
    if (filtered.length === 0) return;
    const filename = `admin_energy_report_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`;
    exportReportsToCSV(filtered, filename);
  };

  const handleExportPDF = () => {
    if (filtered.length === 0) return;
    const filename = `admin_energy_report_${activeTab}_${new Date().toISOString().slice(0, 10)}.pdf`;
    exportReportsToPDF(filtered, filename, 'EnergyPulse - Global System Reports', `Aggregation Level: ${activeTab.toUpperCase()} | Generated: ${new Date().toLocaleString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Header control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Consolidated Grid Reports</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Supervise, filter, and export energy parameters system-wide.</p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-dark-850 bg-white dark:bg-dark-900 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none shadow-sm mr-2"
            placeholder="Search user or device..."
          />
          <button
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-dark-900 dark:hover:bg-dark-850 disabled:opacity-50 text-slate-700 dark:text-dark-200 rounded-xl text-sm font-semibold transition-colors"
          >
            <FileSpreadsheet size={16} />
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportPDF}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-750 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            <Download size={16} />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 dark:bg-dark-900/60 border border-slate-200/20 rounded-2xl max-w-sm">
        {['daily', 'weekly', 'monthly'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              flex-grow py-2 rounded-xl text-sm font-semibold capitalize transition-all
              ${activeTab === tab 
                ? 'bg-white dark:bg-dark-800 text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table list */}
      <div className="glass-panel rounded-3xl border border-slate-200/50 dark:border-dark-800/50 overflow-hidden flex flex-col">
        {loading ? (
          <div className="p-12 text-center animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 bg-slate-200 dark:bg-dark-800 rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Calendar size={48} className="mx-auto mb-4 text-slate-350 dark:text-dark-750" />
            <h3 className="font-bold mb-1">No consolidated reports found</h3>
            <p className="text-xs">Once active devices begin logs calculations, they assemble here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-dark-800 text-slate-400 dark:text-dark-500 uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Report ID</th>
                  <th className="px-6 py-4">Owner User</th>
                  <th className="px-6 py-4">Device Target</th>
                  <th className="px-6 py-4">Generated Date</th>
                  <th className="px-6 py-4">Daily Usage</th>
                  <th className="px-6 py-4">Weekly Usage</th>
                  <th className="px-6 py-4">Monthly Usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-800">
                {filtered.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-450">#{rep.id}</td>
                    <td className="px-6 py-4 font-semibold text-blue-600 flex items-center gap-1.5 mt-1">
                      <User size={12} className="text-slate-400" />
                      <span>{rep.device.user.name}</span>
                    </td>
                    <td className="px-6 py-4 font-medium">{rep.device.deviceName} ({rep.device.deviceType})</td>
                    <td className="px-6 py-4 text-slate-400">{rep.generatedDate}</td>
                    <td className="px-6 py-4 text-green-500 font-semibold">{rep.dailyUsage.toFixed(4)} kWh</td>
                    <td className="px-6 py-4 text-blue-500 font-semibold">{rep.weeklyUsage.toFixed(4)} kWh</td>
                    <td className="px-6 py-4 text-purple-500 font-semibold">{rep.monthlyUsage.toFixed(4)} kWh</td>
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

export default Reports;
