import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Menu, X, ChevronRight } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { title: 'Home', path: '#' },
    { title: 'Features', path: '#features' },
    { title: 'How it works', path: '#works' },
    { title: 'Live preview', path: '#preview' },
  ];

  return (
    <nav className="fixed top-6 left-0 right-0 z-[9999] flex justify-center px-4">
      <div className={`w-full max-w-7xl transition-all duration-500 rounded-full border border-white/20 px-8 py-3 flex justify-between items-center shadow-2xl overflow-hidden relative ${scrolled ? 'bg-[#022c22]/95 backdrop-blur-xl' : 'bg-[#022c22]/85 backdrop-blur-md'}`}>
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2 group relative z-10">
          <div className="p-1.5 bg-white/10 rounded-lg group-hover:bg-white/20 transition-all border border-white/10">
            <Shield className="text-white" size={20} />
          </div>
          <span className="text-lg font-black text-white tracking-widest uppercase">WHITE<span className="text-cyber-green">DUMP</span></span>
        </Link>

        {/* DESKTOP NAV */}
        <div className="hidden md:flex items-center gap-8 relative z-10">
          {navLinks.map((link) => {
            const isExternal = !link.path.startsWith('#');
            const isActive = location.pathname === link.path;

            if (isExternal) {
              return (
                <Link
                  key={link.title}
                  to={link.path}
                  className={`text-[9px] uppercase font-black tracking-widest transition-colors ${isActive ? 'text-cyber-green' : 'text-white/60 hover:text-white'}`}
                >
                  {link.title}
                </Link>
              );
            }

            return (
              <a
                key={link.title}
                href={location.pathname === '/' ? link.path : `/${link.path}`}
                className="text-[9px] uppercase font-black tracking-widest text-white/60 hover:text-white transition-colors"
              >
                {link.title}
              </a>
            );
          })}
          <div className="flex items-center gap-4 border-l border-white/10 pl-8">
            <Link to="/login" className="text-[9px] uppercase font-black tracking-widest text-white/60 hover:text-cyber-green transition-colors">
              Node Access
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2.5 bg-white text-black text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all active:scale-95 flex items-center gap-2 shadow-lg"
            >
              Initialize <ChevronRight size={12} />
            </Link>
          </div>
        </div>

        {/* MOBILE TOGGLE */}
        <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      <div className={`md:hidden fixed inset-0 bg-[#022c22] backdrop-blur-3xl transition-all duration-500 z-[10000] ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none'}`}>
        <div className="flex flex-col items-center justify-center h-full gap-8 px-6">
          {navLinks.map((link) => {
            const isExternal = !link.path.startsWith('#');
            if (isExternal) {
              return (
                <Link
                  key={link.title}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="text-xl font-black uppercase tracking-[0.2em] text-white hover:text-cyber-green transition-colors"
                >
                  {link.title}
                </Link>
              );
            }
            return (
              <a
                key={link.title}
                href={location.pathname === '/' ? link.path : `/${link.path}`}
                onClick={() => setIsOpen(false)}
                className="text-xl font-black uppercase tracking-[0.2em] text-white hover:text-cyber-green transition-colors"
              >
                {link.title}
              </a>
            );
          })}
          <Link to="/login" onClick={() => setIsOpen(false)} className="text-lg font-bold text-white/40">Login</Link>
          <Link to="/signup" onClick={() => setIsOpen(false)} className="w-full py-4 bg-white text-black text-center font-black rounded-2xl uppercase tracking-widest text-[11px]">Signup</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
