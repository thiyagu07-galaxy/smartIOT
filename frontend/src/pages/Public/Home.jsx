import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ChevronRight, ArrowRight, CheckCircle } from 'lucide-react';

const STATS = [
  { value: '3s', label: 'Sensor Update Interval' },
  { value: '100%', label: 'Software Simulated' },
  { value: '6+', label: 'Device Categories' },
  { value: 'JWT', label: 'Secured APIs' },
];

const Home = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-0 left-[-5%] w-[45%] h-[60%] bg-green-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-5%] w-[40%] h-[50%] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 mb-8">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>Intelligent IoT Energy Monitoring Platform</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-tight mb-6">
          Monitor. Analyze.{" "}
          <span className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent">
            Optimize.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-lg text-slate-600 dark:text-dark-400 leading-relaxed mb-10">
          EnerVision AI gives you real-time visibility into every device's
          power consumption, automatically protects against threshold
          breaches, and provides intelligent insights to help reduce
          energy costs.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/register"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-green-500 hover:bg-green-600 text-white font-bold shadow-xl shadow-green-500/20 transition-all"
          >
            Start Monitoring Free
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/features"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-800 font-semibold hover:bg-slate-50 dark:hover:bg-dark-700 transition-all"
          >
            See All Features
            <ChevronRight size={18} />
          </Link>
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap justify-center gap-6 mt-12 text-xs text-slate-500 dark:text-dark-500">
          {[
            "No credit card required",
            "Free to use",
            "JWT secured",
            "Real-time data",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <CheckCircle size={14} className="text-green-500" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-slate-200 dark:border-dark-800 bg-white/50 dark:bg-dark-900/40 py-12">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">
                {stat.value}
              </h3>
              <p className="mt-2 text-xs uppercase tracking-widest text-slate-500 dark:text-dark-400 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;