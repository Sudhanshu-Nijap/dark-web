import React from 'react';
import { Target, Search, Activity, Skull, Shield, Cpu, Network, Zap } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      title: 'Target Acquisition',
      subtitle: 'PHASE 01 // VECOR MAPPING',
      desc: 'Initialization begins with mapping the organizational attack surface. We ingest disparate data points—from domain footprints and IP ranges to executive digital twins—creating a unique neural signature for monitoring.',
      icon: Target,
      tag: 'SCANNING'
    },
    {
      title: 'Neural Harvesting',
      subtitle: 'PHASE 02 // DISTRIBUTED CRAWL',
      desc: 'Our proprietary mesh nodes penetrate shielded indices across Tor, I2P, and ZeroNet. Using advanced bypass protocols, we harvest raw data packets, credential leaks, and encrypted chatter in real-time.',
      icon: Network,
      tag: 'INFILTRATING'
    },
    {
      title: 'Risk Extraction',
      subtitle: 'PHASE 03 // ENTITY SCORING',
      desc: 'Harvested signals pass through our automated gravity scoring engine. Indicators of Compromise (IOCs) are isolated, cross-referenced against global threat feeds, and prioritized by organizational impact.',
      icon: Cpu,
      tag: 'ANALYZING'
    },
    {
      title: 'Mesh Stream',
      subtitle: 'PHASE 04 // INSTANT DELIVERY',
      desc: 'Finalized intelligence is pushed through encrypted Socket.io channels to your central command console. Zero-latency reporting ensures your security team can neutralize threats before they manifest.',
      icon: Zap,
      tag: 'STREAMING'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 relative">
      {/* 🚀 Header */}
      <div className="text-center mb-24">
        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter mb-4 relative inline-block">
          The <span className="text-cyber-green">Extraction</span> Protocol
          <div className="absolute -top-4 -right-4 text-cyber-green/10 text-4xl font-black select-none pointer-events-none uppercase">SYSTEM</div>
        </h2>
        <p className="text-slate-500 text-base font-bold max-w-2xl mx-auto leading-relaxed italic opacity-80">
          A multi-layered intelligence pipeline designed to automate detection across the deepest sectors of the digital abyss.
        </p>
      </div>

      {/* 🔮 Steps Container (Zig-Zag) */}
      <div className="relative space-y-24">
        {/* Connection Line (Desktop) - High Visibility Animated Flow */}
        <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-[2px] bg-slate-200/20 -translate-x-1/2 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyber-green/60 to-transparent bg-[length:100%_400px] animate-flow"></div>
        </div>

        {steps.map((step, i) => (
          <div 
            key={i} 
            className={`flex flex-col ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-8 lg:gap-16 relative`}
          >
            {/* 📍 Step Visual */}
            <div className="flex-1 w-full relative">
              <div className="relative aspect-square max-w-[280px] mx-auto group">
                {/* Glowing Rings */}
                <div className="absolute inset-0 rounded-[3rem] border-2 border-cyber-green/20 animate-pulse-slow"></div>
                <div className="absolute inset-3 rounded-[2.5rem] border border-cyber-green/10 group-hover:border-cyber-green/30 transition-all duration-700"></div>
                
                {/* Central Node */}
                <div className="absolute inset-0 flex items-center justify-center p-8">
                  <div className="w-full h-full bg-gradient-to-br from-white to-cyber-green/5 rounded-[2rem] border border-cyber-green/20 flex items-center justify-center relative shadow-2xl shadow-cyber-green/5 group-hover:scale-105 transition-transform duration-700">
                    <step.icon className="text-cyber-green drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]" size={38} />
                    
                    {/* Status Tag */}
                    <div className="absolute -bottom-3 bg-black px-3 py-1 rounded-full border border-cyber-green/40 shadow-xl">
                      <span className="text-[7px] text-cyber-green font-black tracking-[0.3em] animate-pulse">{step.tag}</span>
                    </div>
                  </div>
                </div>

                {/* Animated Particle Dots */}
                <div className="absolute top-0 right-0 w-2 h-2 bg-cyber-green rounded-full blur-[3px] animate-ping"></div>
              </div>
            </div>

            {/* 📝 Step Content */}
            <div className={`flex-1 text-center ${i % 2 === 0 ? 'lg:text-left' : 'lg:text-right'} relative`}>
              {/* Background Watermark */}
              <div className={`absolute top-0 ${i % 2 === 0 ? 'left-0' : 'right-0'} lg:-translate-y-6 text-[80px] font-black text-slate-100 select-none -z-10 leading-none`}>
                0{i + 1}
              </div>

              <div className="space-y-3 pt-6">
                <span className="text-cyber-green font-black text-[8px] tracking-[0.4em] uppercase block">{step.subtitle}</span>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{step.title}</h3>
                <p className="text-slate-600 text-[12px] font-bold leading-relaxed max-w-md mx-auto lg:mx-0">
                  {step.desc}
                </p>
                
                <div className={`flex items-center gap-2 ${i % 2 === 0 ? 'justify-center lg:justify-start' : 'justify-center lg:justify-end'} pt-4`}>
                   <div className="w-8 h-px bg-slate-200"></div>
                   <span className="text-[7px] font-black tracking-[0.5em] text-slate-400 uppercase">Status: Optimal</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ⚡ Bottom Visual */}
      <div className="mt-24 text-center">
         <div className="w-1 h-20 mx-auto bg-gradient-to-b from-cyber-green/40 to-transparent"></div>
      </div>
    </div>
  );
};

export default HowItWorks;
