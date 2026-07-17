import React from 'react';
import { ShieldCheck, Server, HelpCircle, Layers } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold mb-4">About The Project</h1>
        <p className="text-slate-500 dark:text-dark-400 max-w-2xl mx-auto">
          EnergyPulse is a software-simulated IoT Energy Management concept showing how smart meters feed data into centralized cloud instances for automated analytics and threshold enforcement.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
        <div>
          <h2 className="text-2xl font-bold mb-4">Designed for Academic Evaluation</h2>
          <p className="text-slate-500 dark:text-dark-400 mb-6 leading-relaxed">
            IoT college projects traditionally face barriers around hardware availability, unreliable sensor calibration, and complex power supply dependencies. 
            This simulation bypasses those limitations by providing a **100% Java-simulated sensor system** that behaves identically to true hardware.
          </p>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0">
                <Server size={20} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-white">Central Backend</h4>
                <p className="text-sm text-slate-500 dark:text-dark-400">Spring Boot manages JPA transactions, encrypts sensitive data, handles JWT auth, and schedules simulated data updates.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0">
                <Layers size={20} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-white">Dynamic Dashboards</h4>
                <p className="text-sm text-slate-500 dark:text-dark-400">React + Vite fetches state every 5 seconds, updating lines, bars, pie gauges, alerts, and notifications dynamically.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Graphical diagram mock */}
        <div className="bg-slate-100 dark:bg-dark-900/60 p-8 rounded-3xl border border-slate-200 dark:border-dark-800 shadow-inner">
          <h3 className="font-bold text-lg mb-6 text-center text-slate-800 dark:text-white">System Data Pipe Flow</h3>
          <div className="relative space-y-6">
            <div className="flex items-center gap-4 bg-white dark:bg-dark-800 p-4 rounded-2xl border border-slate-200/50 dark:border-dark-700/50 shadow-sm">
              <div className="w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center font-bold text-sm">1</div>
              <div>
                <h5 className="font-bold text-sm">Simulated IoT Devices (AC, Fan...)</h5>
                <p className="text-xs text-slate-400 dark:text-dark-500">Scheduler creates sensor logs every 5s</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 bg-white dark:bg-dark-800 p-4 rounded-2xl border border-slate-200/50 dark:border-dark-700/50 shadow-sm">
              <div className="w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center font-bold text-sm">2</div>
              <div>
                <h5 className="font-bold text-sm">Spring Boot Service Layer</h5>
                <p className="text-xs text-slate-400 dark:text-dark-500">Filters values against threshold safety limits</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white dark:bg-dark-800 p-4 rounded-2xl border border-slate-200/50 dark:border-dark-700/50 shadow-sm">
              <div className="w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center font-bold text-sm">3</div>
              <div>
                <h5 className="font-bold text-sm">Relational DB & Analytics Engine</h5>
                <p className="text-xs text-slate-400 dark:text-dark-500">Stores logs and aggregates usage (H2/MySQL)</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white dark:bg-dark-800 p-4 rounded-2xl border border-slate-200/50 dark:border-dark-700/50 shadow-sm">
              <div className="w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center font-bold text-sm">4</div>
              <div>
                <h5 className="font-bold text-sm">Interactive Client Dashboards</h5>
                <p className="text-xs text-slate-400 dark:text-dark-500">Renders live gauges, pie breakdowns, and alerts</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
