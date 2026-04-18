import React from 'react';
import { Shield } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="py-8 border-t border-cyber-green/10 bg-[#022c22] relative z-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Brand */}
        <div className="flex items-center gap-3 group">
          <div className="p-2 bg-black/10 rounded-lg">
            <Shield className="text-white" size={14} />
          </div>
          <span className="text-xs font-black text-white tracking-[0.2em] uppercase">
            WHITE<span className="text-cyber-green">DUMP</span>
          </span>
        </div>

        {/* Copyright */}
        <p className="text-white/40 text-[9px] uppercase font-black tracking-[0.3em] text-center md:text-left">
          © 2026 WHITEDUMP. ALL RIGHTS RESERVED // CORE_NODE_01
        </p>

        {/* Links */}
        <div className="flex gap-8 text-[9px] uppercase font-black tracking-[0.2em] text-white/50">
          <a href="#" className="hover:text-cyber-green transition-colors duration-300">Protocols</a>
          <a href="#" className="hover:text-cyber-green transition-colors duration-300">Privacy</a>
          <a href="#" className="hover:text-cyber-green transition-colors duration-300">Terms</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
