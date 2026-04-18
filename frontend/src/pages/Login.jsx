import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight, X } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Login failed');

      localStorage.setItem('token', data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 w-screen h-screen flex items-center justify-center p-4 bg-black/60 backdrop-blur-md z-[999999]">
      {/* Background Animated Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[500px] h-[500px] -top-[250px] -left-[250px] bg-cyber-green/10 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute w-[500px] h-[500px] -bottom-[250px] -right-[250px] bg-cyber-green/5 rounded-full blur-[120px] animate-pulse-slow delay-1000"></div>
      </div>

      <div className="w-full max-w-[440px] p-8 glass-card relative z-10 text-center animate-in fade-in zoom-in duration-300">
        <Link to="/" className="absolute top-6 right-6 text-slate-400 hover:text-white hover:rotate-90 transition-all duration-300">
          <X size={20} />
        </Link>

        <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
          <div className="p-2 bg-cyber-green/10 rounded-lg group-hover:bg-cyber-green/20 transition-colors">
            <Shield className="text-cyber-green" size={24} />
          </div>
          <span className="text-xl font-black text-white tracking-widest uppercase">WHITE<span className="text-cyber-green">DUMP</span></span>
        </Link>

        <h2 className="text-2xl font-black text-white mb-1 uppercase tracking-tight">Welcome Back</h2>
        <p className="text-sm text-slate-500 mb-8 font-bold">Credential validation required to access mesh.</p>

        {error && <div className="mb-6 p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl font-bold">{error}</div>}

        <form onSubmit={handleLogin} className="text-left space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-cyber-green tracking-widest flex items-center gap-2">
              <Mail size={12} /> Work Email
            </label>
            <input
              type="email"
              placeholder="admin@organization.com"
              required
              className="glass-input w-full"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-cyber-green tracking-widest flex items-center gap-2">
              <Lock size={12} /> Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              required
              className="glass-input w-full"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-500">
            <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input type="checkbox" className="accent-cyber-green" /> Remember Device
            </label>
            <Link to="#" className="hover:text-cyber-green-light transition-colors">Recover Signal</Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cyber-button w-full flex items-center justify-center gap-3 mt-4"
          >
            {loading ? 'VALIDATING...' : 'ESTABLISH LINK'} <ArrowRight size={18} />
          </button>
        </form>

        <div className="mt-8 text-xs text-slate-500 font-bold">
          No clearance? <Link to="/signup" className="text-cyber-green hover:underline">Request node access</Link>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Login;
