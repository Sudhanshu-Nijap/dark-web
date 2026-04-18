import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Activity, Lock, Globe } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative px-6 pt-32 pb-20 overflow-hidden min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left Column: Text Content */}
          <div className="flex flex-col items-start text-left animate-in slide-in-from-left duration-1000">
            <div className="mb-8">
              <span className="px-4 py-2 bg-cyber-green/10 border border-cyber-green/20 rounded-full text-[10px] font-black uppercase text-cyber-green tracking-widest flex items-center gap-2 w-fit">
                <div className="w-1.5 h-1.5 bg-cyber-green rounded-full animate-pulse"></div>
                Neural Mesh Protocol v2.4 Active
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight uppercase tracking-tight mb-8">
              Secure Your Digital <span className="text-cyber-green">Stronghold</span>
            </h1>

            <p className="max-w-xl text-base md:text-lg text-slate-600 mb-12 font-bold leading-relaxed">
              WHITE<span className="text-cyber-green">DUMP</span> is an elite threat intelligence mesh providing real-time data harvesting,
              automated risk assessment, and deep-web leak monitoring for high-clearance organizations.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
              <Link
                to="/signup"
                className="px-8 py-4 bg-cyber-green text-black font-black uppercase tracking-widest rounded-2xl hover:bg-cyber-green-light transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl shadow-cyber-green/20 text-[11px]"
              >
                Deploy Node <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 bg-white border border-slate-200 text-slate-900 font-black uppercase tracking-widest rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm text-[11px]"
              >
                Access Vault
              </Link>
            </div>
          </div>

          {/* Right Column: Visual Component */}
          <div className="relative group animate-in slide-in-from-right duration-1000">
            {/* Main Hero Image */}
            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 bg-white p-2">
              <img
                src="/cybersecurity_hero_viz.png"
                alt="Cybersecurity Intelligence Viz"
                className="w-full h-auto rounded-2xl group-hover:scale-[1.02] transition-transform duration-700"
              />

              {/* Overlaying Floating Stats */}
              <div className="absolute top-8 right-8 animate-float">
                <div className="glass-card bg-white/80 backdrop-blur-md border border-slate-200/50 p-3 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg"><Activity className="text-blue-500" size={14} /></div>
                    <div>
                      <div className="text-[7px] font-black text-slate-400 tracking-widest uppercase">Signals</div>
                      <div className="text-xs font-black text-slate-900">1.2M EXTRACTED</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-8 left-8 animate-float delay-1000">
                <div className="glass-card bg-white/80 backdrop-blur-md border border-slate-200/50 p-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-cyber-green/10 rounded-lg"><Lock className="text-cyber-green" size={16} /></div>
                    <div>
                      <div className="text-[8px] font-black text-slate-400 tracking-widest uppercase">Encryption</div>
                      <div className="text-sm font-black text-slate-900">Ω-LEVEL SYNC</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Glows */}
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-cyber-green/10 rounded-full blur-[100px] -z-10 animate-pulse-slow"></div>
            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px] -z-10 animate-pulse-slow delay-2000"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
