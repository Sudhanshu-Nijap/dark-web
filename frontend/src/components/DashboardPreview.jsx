import React from 'react';
import { Activity, Shield, Zap, Terminal, Globe } from 'lucide-react';

const DashboardPreview = () => {
   return (
      <section id="preview" className="py-24 px-6 bg-transparent relative overflow-hidden">
         {/* Background Pulse */}
         <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-cyber-green/5 rounded-full blur-[120px] animate-pulse-slow"></div>

         <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20">
               <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter mb-4">Command <span className="text-cyber-green">Center</span> Preview</h2>
               <p className="text-slate-600 text-base font-bold max-w-2xl mx-auto italic">Experience the high-clearance executive terminal in real-time.</p>
            </div>

            <div className="relative group animate-in zoom-in duration-1000">
               {/* Dashboard Frame */}
               <div className="bg-[#0a0a0f] rounded-3xl overflow-hidden shadow-2xl shadow-cyber-green/20 border border-slate-200 relative z-10 group-hover:scale-[1.02] transition-transform duration-700">
                  {/* Terminal Header */}
                  <div className="bg-white/[0.04] border-b border-white/5 p-4 flex items-center justify-between">
                     <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-500/20"></div>
                        <div className="w-3 h-3 rounded-full bg-cyber-green/20"></div>
                     </div>
                     <div className="text-[9px] uppercase font-black tracking-widest text-slate-500 flex items-center gap-2">
                        <Terminal size={10} className="text-cyber-green" />
                        WHITEDUMP-NODE-Ω.EXE
                     </div>
                     <div className="text-[9px] uppercase font-black tracking-widest text-cyber-green animate-pulse">
                        CONNECTED: 127.0.0.1
                     </div>
                  </div>

                  {/* Mock UI Content */}
                  <div className="bg-black/60 p-8 grid grid-cols-1 md:grid-cols-3 gap-6 h-[400px]">
                     {/* Stats */}
                     <div className="space-y-6">
                        {[
                           { icon: Shield, label: 'MESH STATUS', val: 'ENCRYPTED', color: 'text-cyber-green' },
                           { icon: Activity, label: 'ACTIVE NODES', val: '12 SYNCED', color: 'text-blue-500' },
                           { icon: Zap, label: 'IO EXPOSURE', val: '7.2%', color: 'text-red-500' }
                        ].map((stat, i) => (
                           <div key={i} className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl">
                              <div className="flex items-center gap-4 mb-2 opacity-50"><stat.icon size={14} /> <span className="text-[8px] font-black uppercase tracking-widest">{stat.label}</span></div>
                              <div className={`text-lg font-black ${stat.color}`}>{stat.val}</div>
                           </div>
                        ))}
                     </div>

                     {/* Main Visual */}
                     <div className="md:col-span-2 glass-card h-full flex flex-col items-center justify-center relative overflow-hidden bg-white/[0.01]">
                        <Globe className="text-cyber-green/20 animate-spin-slow" size={200} />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-transparent"></div>
                        <div className="absolute bottom-6 text-center">
                           <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Global Signal Map</div>
                           <div className="flex gap-4">
                              <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></div>
                              <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse delay-500"></div>
                              <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse delay-1000"></div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Background Glows for the Dashboard Frame */}
               <div className="absolute -inset-1 bg-gradient-to-r from-cyber-green/20 to-blue-500/10 rounded-3xl blur-3xl opacity-30 -z-10 group-hover:opacity-50 transition-opacity"></div>
            </div>
         </div>
      </section>
   );
};

export default DashboardPreview;
