import React from 'react';
import { 
  Key, Activity, LayoutGrid, AlertTriangle, FileText, Database, ShieldCheck, Download 
} from 'lucide-react';

const Features = () => {
  const list = [
    { title: 'JWT Authentication', desc: 'Secure register and logins for both User and Admin accounts. Tokens are verified on every API request.', icon: Key, color: 'text-green-500 bg-green-500/10' },
    { title: 'Live Monitoring', desc: 'Watch simulated telemetry logs refresh every 5 seconds on responsive, animated charts.', icon: Activity, color: 'text-blue-500 bg-blue-500/10' },
    { title: 'Separate Role Dashboards', desc: 'End Users configure devices and view custom metrics. Admins regulate system logs and user directories.', icon: LayoutGrid, color: 'text-purple-500 bg-purple-500/10' },
    { title: 'Automated Alerts', desc: 'Rules trigger warning entries when voltage &gt; 250V, power &gt; 1000W, or temperature &gt; 45°C.', icon: AlertTriangle, color: 'text-red-500 bg-red-500/10' },
    { title: 'Export Data', desc: 'Generate and download detailed PDF summaries or spreadsheet tables instantly in the browser.', icon: FileText, color: 'text-amber-500 bg-amber-500/10' },
    { title: 'Dual Database Profiles', desc: 'Runs instantly on H2 in-memory mode, or hooks to persistent MySQL databases via application settings.', icon: Database, color: 'text-cyan-500 bg-cyan-500/10' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold mb-4">Core Platform Features</h1>
        <p className="text-slate-500 dark:text-dark-400 max-w-xl mx-auto">
          An production-grade stack mapping the requirements of modern SCADA and telemetry dashboards.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {list.map((f, i) => {
          const Icon = f.icon;
          return (
            <div key={i} className="glass-card p-6 rounded-3xl transition-transform hover:-translate-y-1">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${f.color}`}>
                <Icon size={24} />
              </div>
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 dark:text-dark-400 leading-relaxed">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Features;
