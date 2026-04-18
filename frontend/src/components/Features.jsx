import React from 'react';
import { Shield, Search, Terminal, Globe, Zap, Cpu } from 'lucide-react';

const Features = () => {
  const features = [
    {
      title: 'Dark Web Harvesting',
      desc: 'Deep-level crawling of Tor and I2P networks for leaked credentials and enterprise assets.',
      icon: Search,
      color: 'text-cyber-green'
    },
    {
      title: 'Real-time Intelligence',
      desc: 'Instant streaming of identified threats to your organization console via Neural Mesh.',
      icon: Terminal,
      color: 'text-blue-500'
    },
    {
      title: 'Automated Response',
      desc: 'Programmatic risk assessment and immediate alerting via high-priority Discord webhooks.',
      icon: Shield,
      color: 'text-red-500'
    },
    {
      title: 'Global Mesh Protocol',
      desc: 'Distributed intelligence nodes across multiple continents ensuring zero downtime monitoring.',
      icon: Globe,
      color: 'text-amber-500'
    },
    {
      title: 'IOC Registry',
      desc: 'Comprehensive database of identified Indicators of Compromise for defensive refinement.',
      icon: Cpu,
      color: 'text-purple-500'
    },
    {
      title: 'Signal Isolation',
      desc: 'Proprietary filtering technology that isolates actual threats from background network noise.',
      icon: Zap,
      color: 'text-emerald-500'
    }
  ];

  return (
    <section id="how-it-works" className="py-32 px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20 animate-in fade-in slide-in-from-top duration-700">
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter mb-4">Core <span className="text-cyber-green">Matrix</span> Protocols</h2>
          <p className="text-slate-600 text-base font-bold max-w-2xl mx-auto italic opacity-80">The building blocks of our advanced organizational intelligence platform.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="bg-gradient-to-br from-white via-white to-cyber-green/10 border border-cyber-green/20 p-10 rounded-3xl hover:border-cyber-green/40 group transition-all duration-500 hover:-translate-y-2 shadow-sm hover:shadow-xl hover:shadow-cyber-green/5">
              <div className="mb-6 p-4 bg-cyber-green/5 rounded-2xl w-fit group-hover:scale-110 transition-transform">
                <feature.icon className={`${feature.color} opacity-80 group-hover:opacity-100 transition-opacity`} size={28} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3 uppercase tracking-tight">{feature.title}</h3>
              <p className="text-slate-600 text-[12px] leading-relaxed font-bold opacity-80 group-hover:opacity-100 transition-opacity">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
