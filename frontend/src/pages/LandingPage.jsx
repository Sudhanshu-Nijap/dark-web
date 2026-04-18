import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import DashboardPreview from '../components/DashboardPreview';
import Footer from '../components/Footer';

function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    console.log("Current Route Path:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen relative selection:bg-cyber-green selection:text-white">
      {/* 1. Base White Layer */}
      <div className="fixed inset-0 bg-white -z-30"></div>

      {/* 2. Gradient Layer */}
      <div className="fixed inset-0 bg-gradient-to-br from-white via-white to-[#f7fee7]/40 -z-20"></div>

      {/* 3. The Grid Layer (80px Animated) - Increased Visibility */}
      <div
        className="fixed inset-0 pointer-events-none -z-10 [background-image:linear-gradient(rgba(16,185,129,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.1)_1px,transparent_1px)] [background-size:80px_80px] animate-[drift_20s_linear_infinite]"
      ></div>

      <Navbar />
      <main className="relative z-0">
        <section className="bg-transparent"><Hero /></section>
        <section id="features" className="bg-[#f2fcf7] border-y border-cyber-green/10"><Features /></section>
        <section id="how-it-works" className="relative overflow-hidden"><HowItWorks /></section>
        <section id="preview" className="bg-[#f2fcf7] border-y border-cyber-green/10"><DashboardPreview /></section>
      </main>

      <Footer />

      {/* Outlet at the bottom avoids pushing content down while staying on top */}
      <div className="relative z-[10001]">
        <Outlet />
      </div>
    </div>
  );
}

const SectionDivider = ({ label }) => (
  <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-8 group">
    {/* Animated Signal Line Left */}
    <div className="h-px flex-grow bg-gradient-to-r from-transparent via-slate-200 to-cyber-green/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-cyber-green/10 animate-[drift_3s_linear_infinite] w-full" style={{ width: '200%', backgroundSize: '160px 100%' }}></div>
    </div>

    {/* Catchy Label Node */}
    <div className="flex items-center gap-4 bg-white border border-slate-200 px-6 py-2 rounded-full shadow-sm group-hover:border-cyber-green/40 transition-all duration-700">
      <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse relative">
        <div className="absolute -inset-2 bg-cyber-green/20 rounded-full blur-[6px] animate-ping scale-75"></div>
      </div>
      <span className="text-[9px] font-black text-slate-900 tracking-[0.2em] uppercase">
        {label}
      </span>
      <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse relative delay-700">
        <div className="absolute -inset-2 bg-cyber-green/20 rounded-full blur-[6px] animate-ping scale-75"></div>
      </div>
    </div>

    {/* Animated Signal Line Right */}
    <div className="h-px flex-grow bg-gradient-to-l from-transparent via-slate-200 to-cyber-green/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-cyber-green/10 animate-[drift_3s_linear_infinite] w-full" style={{ width: '200%', backgroundSize: '160px 100%' }}></div>
    </div>
  </div>
);

export default LandingPage;
