import React, { useState, useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  AlertTriangle,
  Activity,
  Skull,
  Search,
  Terminal,
  Globe,
  Zap,
  Filter,
  RefreshCw,
  LogOut,
  X,
  LayoutDashboard,
  Cpu,
  Trash2,
  PieChart as PieIcon,
  Link as LinkIcon
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');

const Dashboard = () => {
  const navigate = useNavigate();
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [history, setHistory] = useState([]);
  const [filterQuery, setFilterQuery] = useState(null);
  const [sourceFilter, setSourceFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');

  const filteredThreats = useMemo(() => {
    // 🛡️ Mission-Focused Mode: Only show data if a target mission is active
    if (!filterQuery) return [];

    let data = threats;

    // Filter by Source if active
    if (sourceFilter !== 'all') {
      data = data.filter(t => t.source_type?.toLowerCase() === sourceFilter.toLowerCase());
    }

    // Filter by Keyword/Query (Mission target)
    return data.filter(t =>
      t.title?.toLowerCase().includes(filterQuery.toLowerCase()) ||
      t.content?.toLowerCase().includes(filterQuery.toLowerCase()) ||
      t.search_query?.toLowerCase() === filterQuery.toLowerCase() ||
      (t.body && t.body.toLowerCase().includes(filterQuery.toLowerCase()))
    );
  }, [threats, filterQuery, sourceFilter]);

  // 📊 DERIVED ANALYTICS (Context-aware based on filter)
  const analytics = useMemo(() => {
    const data = filteredThreats;
    if (data.length === 0) {
      return {
        total: 0,
        critical: 0,
        chartData: [{ t: '00:00', v: 0 }, { t: '23:59', v: 0 }],
        iocs: ['No active mission acquired'],
        radar: [
          { label: 'Credential Leaks', val: 0, color: 'bg-slate-500/20' },
          { label: 'Exposed Assets', val: 0, color: 'bg-slate-500/20' },
          { label: 'Social Engineering', val: 0, color: 'bg-slate-500/20' },
          { label: 'Network Probing', val: 0, color: 'bg-slate-500/20' }
        ]
      };
    }

    const criticalCount = data.length; // Count all as critical in recall-first mode

    // Generate Activity Chart Data from real timestamps
    const activityMap = {};
    data.forEach(t => {
      const ts = t.created_at || t.timestamp;
      const hour = new Date(ts).getHours();
      const label = `${hour}:00`;
      activityMap[label] = (activityMap[label] || 0) + 1;
    });

    const chartData = Object.entries(activityMap)
      .map(([t, v]) => ({ t, v }))
      .sort((a, b) => parseInt(a.t) - parseInt(b.t));

    // Extract IOCs
    const iocs = data.flatMap(t => [
      ...(t.iocs?.ipv4 || []),
      ...(t.iocs?.onion_url || []),
      ...(t.iocs?.email || [])
    ]).slice(0, 5);

    // Calculate Vulnerability Radar (based on categories)
    const total = data.length || 1;
    const categories = {
      'Credential Leaks': data.filter(t => t.threat_category?.includes('leak')).length,
      'Exposed Assets': data.filter(t => t.threat_category?.includes('asset')).length,
      'Social Engineering': data.filter(t => t.threat_category?.includes('phish')).length,
      'Network Probing': data.filter(t => t.threat_category?.includes('recon')).length
    };

    return {
      total: data.length,
      critical: criticalCount,
      chartData: chartData.length > 0 ? chartData : [{ t: '00:00', v: 0 }, { t: '23:59', v: 0 }],
      iocs: iocs.length > 0 ? iocs : ['No IOCs detected'],
      latestV8: data.find(t => t.source_type === 'v8_scan'),
      radar: Object.entries(categories).map(([label, count]) => ({
        label,
        val: count,
        color: label.includes('Leak') ? 'bg-red-500' : 'bg-emerald-500'
      }))
    };
  }, [filteredThreats]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Initialize with only mission history; threats fetch will be targeted
    fetchHistory();
    fetchThreats(); // Keep in memory but keep UI blank by default

    socket.on('new-threat', (threat) => {
      setThreats(prev => [threat, ...prev]);
    });

    return () => socket.off('new-threat');
  }, [navigate]);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/threats/history`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch history');
    }
  };

  const fetchThreats = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/threats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
        return;
      }

      const data = await response.json();
      setThreats(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch threats');
    } finally {
      setLoading(false);
    }
  };

  const handleScrape = async () => {
    if (!searchQuery) return;
    const targetQuery = searchQuery;
    setIsScraping(true);
    setFilterQuery(targetQuery); // Activate UI for the new target mission
    try {
      // 🚀 Dispatch V8 Intelligence Mission (Modular OSINT Pipeline)
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/threats/v8/scan`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query: targetQuery, organization: 'Internal' })
      });
      
      if (!response.ok) throw new Error('V8 Engine Dispatch Failed');
      
      setSearchQuery('');
      fetchHistory();
    } catch (err) {
      console.error('V8 Scan trigger failed:', err.message);
    } finally {
      setIsScraping(false);
    }
  };

  const handleDeleteHistory = async (id, e) => {
    e.stopPropagation();
    console.log('[DEBUG] Deleting mission ID:', id);
    if (!window.confirm('PERMANENTLY PURGE MISSION LOG?')) return;

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

      const response = await fetch(`${apiUrl}/api/threats/history/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const resData = await response.json();

      if (response.ok) {
        setHistory(prev => prev.filter(h => String(h._id) !== String(id)));
        if (filterQuery) setFilterQuery(null);
        fetchHistory();
        alert('MISSION PURGED');
      } else {
        alert('DELETE FAILED: ' + (resData.message || 'Unknown error'));
        console.error('Delete mission failed:', resData);
      }
    } catch (err) {
      alert('NETWORK ERROR: ' + err.message);
      console.error('Delete mission network error:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="h-screen w-full bg-[#030303] text-slate-300 font-sans selection:bg-emerald-500/30 flex flex-col overflow-hidden">
      <header className="h-16 px-8 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-md z-50 shrink-0">
        <div className="flex items-center gap-6">
          <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center glow-green">
            <Shield className="text-emerald-500" size={20} />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter text-white leading-none">
              WHITE<span className="text-emerald-500">DUMP</span>
            </h1>
            <p className="text-[8px] uppercase tracking-[0.3em] text-slate-600 font-bold mt-1">Threat Intelligence Mesh</p>
          </div>
        </div>

        <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl p-1 gap-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === 'overview' ? 'bg-emerald-500 text-black shadow-[0_0_20px_#10b98144]' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
          >
            <LayoutDashboard size={14} />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === 'search' ? 'bg-emerald-500 text-black shadow-[0_0_20px_#10b98144]' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
          >
            <Search size={14} />
            Search
          </button>
        </div>

        <div className="flex items-center gap-10">
          <div className="flex flex-col items-end">
            <span className="text-[8px] uppercase tracking-widest text-slate-600 font-black mb-1">Mesh Status</span>
            <span className="text-[10px] text-emerald-500 font-mono font-bold tracking-tighter">ENCRYPTED</span>
          </div>
          <div className="flex flex-col items-end border-l border-white/10 pl-10">
            <span className="text-[8px] uppercase tracking-widest text-slate-600 font-black mb-1">Active Nodes</span>
            <span className="text-[10px] text-white font-mono font-bold tracking-tighter">12 SYNCED</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 ml-4 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group"
          >
            <LogOut size={14} className="text-slate-500 group-hover:text-red-500 transition-colors" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white">Disconnect</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 overflow-hidden min-h-0 bg-[radial-gradient(circle_at_50%_-20%,_#10b98108,_transparent_50%)]">
        <div className="max-w-[1600px] mx-auto h-full flex flex-col overflow-hidden">

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full animate-in fade-in slide-in-from-bottom-4 duration-700 overflow-hidden">
              <div className="lg:col-span-8 flex flex-col gap-6 overflow-hidden">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Threats', value: analytics.total, icon: Skull, color: 'text-slate-400' },
                    { label: 'Critical Leaks', value: analytics.critical, icon: AlertTriangle, color: 'text-red-500' },
                    { label: 'Org Exposure', value: '4.2%', icon: Globe, color: 'text-blue-500' },
                    { label: 'Integrations', value: '2 ACTIVE', icon: Zap, color: 'text-emerald-500' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-[#11111a] border border-white/5 rounded-2xl p-4 hover:border-emerald-500/20 transition-all group relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-2 opacity-5">
                        <stat.icon size={48} />
                      </div>
                      <h3 className="text-2xl font-bold text-white tracking-tighter">{stat.value}</h3>
                      <p className="text-[10px] text-slate-500 uppercase font-black mt-1 tracking-widest">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-[#11111a] border border-white/5 rounded-3xl p-6 relative flex-1 flex flex-col min-h-0">
                  <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
                    <h3 className="font-bold text-white flex items-center gap-2 text-sm uppercase tracking-wider">
                      <Activity size={16} className="text-emerald-500" />
                      {filterQuery ? `Mission Activity: ${filterQuery}` : 'Global Telemetry Activity'}
                    </h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 transition-all hover:border-emerald-500/40">
                        <Filter size={12} className="text-emerald-500/50" />
                        <select
                          className="bg-transparent text-[10px] font-black text-emerald-500 outline-none uppercase tracking-widest cursor-pointer appearance-none pr-4"
                          value={filterQuery || ''}
                          onChange={(e) => setFilterQuery(e.target.value || null)}
                        >
                          <option value="" className="bg-[#0a0a0f] text-slate-500">GLOBAL MESH</option>
                          {history.map((h, i) => (
                            <option key={i} value={h.query} className="bg-[#0a0a0f] text-emerald-500">
                              {h.query.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                      {filterQuery && (
                        <button
                          onClick={() => setFilterQuery(null)}
                          className="text-[9px] font-black text-red-500/60 hover:text-red-500 transition-colors uppercase tracking-[0.2em]"
                        >
                          [ RESET ]
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.chartData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="t" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0a0a0f', borderColor: '#ffffff10', borderRadius: '12px' }} />
                        <Area type="monotone" dataKey="v" stroke="#10b981" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-6 overflow-hidden">
                <div className="bg-[#11111a] border border-white/5 rounded-3xl p-7 flex-1 flex flex-col overflow-hidden">
                  <h3 className="font-bold text-white mb-8 flex items-center gap-3 text-xs uppercase tracking-[0.2em]">
                    <Shield size={14} className="text-emerald-500" />
                    Exposure Matrix {filterQuery && `[${filterQuery}]`}
                  </h3>
                  <div className="space-y-6 overflow-y-auto pr-1 flex-1 custom-scrollbar">
                    {analytics.radar.map((v, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-[9px] mb-2 uppercase font-black tracking-widest">
                          <span className="text-slate-500">{v.label}</span>
                          <span className="text-white">{v.val} Hits</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <div className={`h-full ${v.color} transition-all duration-1000`} style={{ width: `${Math.min(100, (v.val / (analytics.total || 1)) * 100)}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* GRAPHICAL TELEMETRY REPLACE MINI-LOG */}
                <div className="bg-[#11111a] border border-white/5 rounded-3xl p-7 h-[250px] shrink-0 flex flex-col overflow-hidden relative group">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-white text-[10px] uppercase tracking-[0.2em] flex items-center gap-3">
                      <PieIcon size={12} className="text-emerald-500" />
                      Hit Distribution
                    </h3>
                  </div>
                  <div className="flex-1 min-h-0 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.radar}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="val"
                        >
                          {analytics.radar.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.color.includes('bg-red-500') ? '#ef4444' : '#10b981'}
                              stroke="none"
                              className="hover:opacity-80 transition-opacity cursor-pointer"
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0a0a0f', border: '1px solid #ffffff10', borderRadius: '12px' }}
                          itemStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-10">
                      <span className="text-white text-xl font-bold leading-none">{analytics.total}</span>
                      <span className="text-[8px] uppercase tracking-tighter text-slate-500 font-black">Intel Blocks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'search' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full animate-in fade-in slide-in-from-bottom-4 duration-700 overflow-hidden">
              <div className="lg:col-span-8 flex flex-col gap-6 overflow-hidden">
                <div className="bg-[#11111a] border border-white/5 rounded-3xl flex-1 flex flex-col min-h-0 overflow-hidden">
                  <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
                    <h3 className="font-bold text-white text-xs uppercase tracking-[0.2em] flex items-center gap-3">
                      <Terminal size={14} className="text-emerald-500" />
                      Realtime Intel Stream
                    </h3>
                    <div className="flex items-center gap-1.5 bg-black/40 border border-white/5 rounded-xl p-1 shrink-0">
                      {['all', 'onion', 'reddit'].map((f) => (
                        <button
                          key={f}
                          onClick={() => setSourceFilter(f)}
                          className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${sourceFilter === f ? 'bg-emerald-500 text-black shadow-[0_0_15px_#10b98144]' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>

                    {filterQuery && (
                      <div className="flex items-center gap-2 px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest truncate max-w-[100px]">Target: {filterQuery}</span>
                        <button onClick={() => setFilterQuery(null)} className="text-emerald-500/50 hover:text-emerald-500">
                          <X size={10} />
                        </button>
                      </div>
                    )}
                    <button className="p-2 hover:bg-white/5 rounded-lg border border-white/5 transition-colors" onClick={fetchThreats}>
                      <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
                    {filteredThreats.length > 0 ? filteredThreats.map((threat, i) => (
                      <div key={i} className="group bg-black/40 border-l-2 border-emerald-500/20 hover:border-emerald-500 p-5 rounded-r-2xl transition-all">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[8px] font-black rounded uppercase tracking-widest">
                              DETECTED
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 group-hover:text-emerald-400 transition-colors">
                              {threat.source_type || 'DARK WEB'}
                            </span>
                          </div>
                          <span className="text-[8px] font-mono text-slate-600 font-bold">{new Date().toLocaleTimeString()}</span>
                        </div>
                        <h4 className="text-[11px] font-black text-white uppercase tracking-tight mb-2">{threat.title || 'Extracted Intel Block'}</h4>
                        <p className="text-[10px] leading-relaxed text-slate-500 font-mono line-clamp-2 mb-4">
                          {threat.content || 'Data extraction in progress... No summary available for this intelligence node.'}
                        </p>

                        {/* V8 SCAN ENHANCED SUMMARY (Detailed Intelligence Blocks) */}
                        {threat.source_type === 'v8_scan' && threat.results_summary && (
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            {[
                              { label: 'Dark Web', val: threat.results_summary.onion_hits, icon: Globe, color: 'text-emerald-500' },
                              { label: 'Reddit', val: threat.results_summary.reddit_hits, icon: Activity, color: 'text-orange-400' }
                            ].map((stat, idx) => (
                              <div key={idx} className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col items-center justify-center gap-1 hover:border-white/20 transition-all">
                                <stat.icon size={12} className={stat.color} />
                                <span className="text-[10px] font-bold text-white">{stat.val}</span>
                                <span className="text-[7px] uppercase tracking-widest text-slate-500">{stat.label}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* SOURCE NODE URL */}
                        {threat.post_url && threat.source_type !== 'v8_scan' && (
                          <div className="flex flex-col gap-2 mb-4 bg-black/20 p-3 rounded-xl border border-white/5">
                            <span className="text-[7px] uppercase font-black tracking-[0.2em] text-slate-600">Source Node</span>
                            <a
                              href={threat.post_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[9px] font-mono text-emerald-500/80 hover:text-emerald-500 transition-colors flex items-center gap-2 truncate"
                            >
                              <LinkIcon size={10} />
                              {threat.post_url}
                            </a>
                          </div>
                        )}

                        {/* CONFIDENTIAL DATA (IOCS) */}
                        {threat.iocs && Object.values(threat.iocs).some(arr => arr.length > 0) && (
                          <div className="flex flex-col gap-3">
                            <span className="text-[7px] uppercase font-black tracking-[0.2em] text-red-500/60">Confidential Data Extraction</span>
                            <div className="flex flex-wrap gap-2">
                              {Object.entries(threat.iocs).map(([type, values]) => (
                                values.map((val, idx) => (
                                  <div key={`${type}-${idx}`} className="flex items-center gap-2 px-2 py-1 bg-white/[0.03] border border-white/5 rounded-md group/tag hover:border-emerald-500/30 transition-all">
                                    <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">{type}</span>
                                    <span className="text-[9px] font-mono text-slate-400 group-hover/tag:text-emerald-400 transition-colors">{val}</span>
                                  </div>
                                ))
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )) : (
                      <div className="h-full flex flex-col items-center justify-center opacity-20 grayscale scale-95 transition-all">
                        <Cpu size={48} className="text-emerald-500 mb-6 animate-pulse" />
                        <p className="text-[10px] uppercase font-bold tracking-[0.4em] text-center leading-loose">
                          Awaiting Target Acquisition<br />Initialize Mission to Stream
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-6 overflow-hidden">
                <div className="bg-emerald-500/[0.03] border border-emerald-500/20 rounded-3xl p-7 relative group">
                  <h3 className="font-bold text-emerald-500 mb-6 flex items-center gap-3 text-xs uppercase tracking-[0.2em]">
                    <Globe size={14} />
                    Target Acquisition
                  </h3>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter domain or query..."
                      className="w-full bg-black/60 border border-white/5 rounded-xl px-4 py-3.5 text-xs font-mono text-white placeholder:text-slate-700 outline-none focus:border-emerald-500/50 transition-all pr-24"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button
                      onClick={handleScrape}
                      disabled={isScraping || !searchQuery}
                      className="absolute right-2 top-2 bottom-2 px-4 bg-emerald-500 text-black rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-emerald-400 disabled:opacity-20 transition-all flex items-center gap-2"
                    >
                      {isScraping ? <RefreshCw size={10} className="animate-spin" /> : <Search size={10} />}
                      Scan
                    </button>
                  </div>
                </div>

                <div className="bg-[#11111a] border border-white/5 rounded-3xl p-7 flex-1 flex flex-col min-h-0 overflow-hidden">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-white text-xs uppercase tracking-[0.2em] flex items-center gap-3">
                      <Activity size={14} className="text-emerald-500" />
                      Mission Log
                    </h3>
                  </div>
                  <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-1">
                    {history.length > 0 ? history.map((mission, i) => (
                      <div
                        key={i}
                        onClick={() => setFilterQuery(filterQuery === mission.query ? null : mission.query)}
                        className={`bg-black/40 rounded-xl p-4 text-[10px] font-mono border transition-all cursor-pointer group flex flex-col gap-2 relative ${filterQuery === mission.query ? 'border-emerald-500/50 bg-emerald-500/5 glow-green' : 'border-white/5 hover:border-white/20'}`}
                      >
                        <div className="flex justify-between items-center mr-6">
                          <span className="text-emerald-500 font-bold uppercase tracking-widest">{mission.query}</span>
                          <span className="text-slate-700 text-[8px]">{new Date(mission.timestamp).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between items-center opacity-30">
                          <span className="text-[8px] uppercase">{mission.status || 'Dispatched'}</span>
                          <span className="text-[8px]">{new Date(mission.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <button
                          onClick={(e) => handleDeleteHistory(mission._id, e)}
                          className="absolute right-4 top-4 p-1 rounded-md bg-white/0 hover:bg-red-500/10 text-slate-700 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )) : (
                      <div className="mt-12 text-center opacity-20">
                        <p className="text-[10px] uppercase font-bold tracking-widest leading-loose">No Mission History</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
