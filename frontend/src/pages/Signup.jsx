import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { User, Building, Mail, Lock, ArrowRight, X, Shield } from 'lucide-react';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    organization: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.email,
          email: formData.email,
          password: formData.password,
          organization: formData.organization,
          role: 'admin'
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Signup failed');

      localStorage.setItem('token', data.token);
      navigate('/onboarding');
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
        <div className="absolute w-[500px] h-[500px] -bottom-[250px] -left-[250px] bg-cyber-green/10 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute w-[500px] h-[500px] -top-[250px] -right-[250px] bg-cyber-green/5 rounded-full blur-[120px] animate-pulse-slow delay-1000"></div>
      </div>

      <div className="w-full max-w-[480px] p-8 glass-card relative z-10 text-center animate-in fade-in zoom-in duration-300">
        <Link to="/" className="absolute top-6 right-6 text-slate-400 hover:text-white hover:rotate-90 transition-all duration-300">
          <X size={20} />
        </Link>

        <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
          <div className="p-2 bg-cyber-green/10 rounded-lg group-hover:bg-cyber-green/20 transition-colors">
            <Shield className="text-cyber-green" size={24} />
          </div>
          <span className="text-xl font-black text-white tracking-widest uppercase">WHITE<span className="text-cyber-green">DUMP</span></span>
        </Link>

        <h2 className="text-2xl font-black text-white mb-1 uppercase tracking-tight">Register Node</h2>
        <p className="text-sm text-slate-500 mb-8 font-bold">Initialize organizational intelligence protocols.</p>

        {error && <div className="mb-6 p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl font-bold">{error}</div>}

        <form onSubmit={handleSignup} className="text-left space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black text-cyber-green tracking-widest flex items-center gap-2">
                <User size={12} /> First Name
              </label>
              <input
                type="text"
                placeholder="John"
                required
                className="glass-input w-full"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black text-cyber-green tracking-widest flex items-center gap-2">
                <User size={12} /> Last Name
              </label>
              <input
                type="text"
                placeholder="Doe"
                required
                className="glass-input w-full"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-cyber-green tracking-widest flex items-center gap-2">
              <Building size={12} /> Organization
            </label>
            <input
              type="text"
              placeholder="Acme Corp"
              required
              className="glass-input w-full"
              value={formData.organization}
              onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-cyber-green tracking-widest flex items-center gap-2">
              <Mail size={12} /> Work Email
            </label>
            <input
              type="email"
              placeholder="john@acme.com"
              required
              className="glass-input w-full"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-cyber-green tracking-widest flex items-center gap-2">
              <Lock size={12} /> Secure Password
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

          <button
            type="submit"
            disabled={loading}
            className="cyber-button w-full flex items-center justify-center gap-3 mt-6"
          >
            {loading ? 'INITIALIZING...' : 'ESTABLISH NODE'} <ArrowRight size={18} />
          </button>
        </form>

        <div className="mt-8 text-xs text-slate-500 font-bold">
          Already synced? <Link to="/login" className="text-cyber-green hover:underline">Log in to mesh</Link>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Signup;
