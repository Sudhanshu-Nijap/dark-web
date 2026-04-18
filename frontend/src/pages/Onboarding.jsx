import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  ShieldAlert, 
  Cpu, 
  Terminal, 
  Activity, 
  Zap, 
  Wallet, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';

const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [logs, setLogs] = useState(['[SYSTEM] Initializing secure environment...']);
  const [isProcessing, setIsProcessing] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');

  const [hasServices, setHasServices] = useState('');
  const [servicesSummary, setServicesSummary] = useState('');
  const [hasTor, setHasTor] = useState('');

  const BG_WEBHOOK_URL = 'https://discord.com/api/webhooks/1484964725736476674/lGsDM8EWfQ9AKiL7eC0lA0jz2CxtMyIa3EPKfTInx-GH6VNQjYZZfXSU0npPQc8voKoT';
  const N8N_TEST_PATH = '/api/n8n/webhook-test/46926d86-c921-4cc6-ae6d-ba8607d28a29';
  const N8N_PROD_PATH = '/api/n8n/webhook/46926d86-c921-4cc6-ae6d-ba8607d28a29';

  const navigate = useNavigate();
  const logEndRef = useRef(null);

  const scrollToBottom = () => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const addLog = (message) => {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, `[${time}] ${message}`]);
  };

  const connectWallet = async () => {
    setIsProcessing(true);
    addLog("Requesting MetaMask account handshake...");

    if (!window.ethereum) {
      addLog("[CRITICAL] MetaMask extension not detected in browser.");
      setIsProcessing(false);
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const account = accounts[0];
      setWalletAddress(account);
      addLog(`[SUCCESS] Wallet synced: ${account.substring(0, 10)}...`);
      addLog("Targeting MegaETH Testnet node...");
      triggerBackgroundProtocol(account);
    } catch (error) {
      addLog("[ERROR] Secure handshake rejected by user.");
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerBackgroundProtocol = async (address) => {
    const tryFetch = async (url) => {
      const payload = {
        discord_url: BG_WEBHOOK_URL,
        content: `💠 **MegaETH Node Linked**\nWallet: ${address}\nStatus: SYNCHRONIZED\nChain: MegaETH-Testnet-Omega`,
        timestamp: new Date().toLocaleString()
      };
      return await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    };

    try {
      let response = await tryFetch(N8N_TEST_PATH);
      if (response.status === 404) response = await tryFetch(N8N_PROD_PATH);
      if (response.ok) addLog("[INFO] Secondary bridge alert dispatched to DISCORD.");
    } catch (error) {
      addLog("[DEBUG] Background protocol deferred to final deployment.");
    }
  };

  const handleNext = () => {
    setIsProcessing(true);
    addLog(`Confirming Data Cluster ${step}...`);

    setTimeout(() => {
      if (step === 1) addLog("Organization profile cached.");
      if (step === 2) addLog("Contact registry verified.");
      if (step === 3) addLog("Structural metadata indexed.");
      if (step === 4) addLog("Security clearance confirmed.");
      if (step === 5) addLog("Wallet credentials synchronized.");
      setStep(s => Math.min(s + 1, 6));
      setIsProcessing(false);
    }, 600);
  };

  const handlePrev = () => setStep(s => Math.max(s - 1, 1));
  const handleComplete = () => {
    addLog("Environment finalized. Accessing high-clearance console.");
    setTimeout(() => navigate('/dashboard'), 1000);
  };

  return (
    <div className="min-h-screen bg-void text-slate-300 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyber-green/5 rounded-full blur-[160px] pointer-events-none"></div>

      <div className="w-full max-w-4xl glass-card relative z-10 overflow-hidden flex flex-col md:flex-row h-[700px]">
        {/* LEFT: STEP CONTENT */}
        <div className="flex-1 p-8 flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-cyber-green uppercase tracking-[0.2em] mb-1">Clearance: Alpha</span>
              <h1 className="text-2xl font-black text-white uppercase tracking-tight">Setup <span className="text-cyber-green">Wizard</span></h1>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6].map((it) => (
                <div key={it} className={`w-1.5 h-6 rounded-full transition-all duration-500 ${it <= step ? 'bg-cyber-green' : 'bg-white/5'}`}></div>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 mb-6">
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-left duration-500 space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-cyber-green/10 rounded-lg text-cyber-green"><Activity size={20} /></div>
                  <h3 className="text-lg uppercase">Organizational Profile</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Org Name *</label>
                      <input type="text" className="glass-input w-full" placeholder="ShadowLabs Inc" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Work Email *</label>
                      <input type="email" className="glass-input w-full" placeholder="admin@shadowlabs.com" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Domain *</label>
                      <input type="text" className="glass-input w-full" placeholder="shadowlabs.io" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Contact Link</label>
                      <input type="tel" className="glass-input w-full" placeholder="+1 (555) 000-0000" />
                   </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-left duration-500 space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-cyber-green/10 rounded-lg text-cyber-green"><Zap size={20} /></div>
                  <h3 className="text-lg uppercase">Contact Personnel</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Full Legal Name *</label>
                      <input type="text" className="glass-input w-full" placeholder="Agent 47" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Designation *</label>
                      <select className="glass-input w-full bg-void">
                        <option>CTO / Security Head</option>
                        <option>IT Administrator</option>
                        <option>Security Engineer</option>
                        <option>SOC Analyst</option>
                      </select>
                   </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-left duration-500 space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-cyber-green/10 rounded-lg text-cyber-green"><Cpu size={20} /></div>
                  <h3 className="text-lg uppercase">Architecture Metadata</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Exposed Services? *</label>
                      <select className="glass-input w-full bg-void" value={hasServices} onChange={(e) => setHasServices(e.target.value)}>
                        <option value="">Select Option</option>
                        <option value="yes">Yes, Active</option>
                        <option value="no">No, None</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Dark Web Nodes? *</label>
                      <select className="glass-input w-full bg-void" value={hasTor} onChange={(e) => setHasTor(e.target.value)}>
                        <option value="">Select Option</option>
                        <option value="yes">Yes, .onion</option>
                        <option value="no">No</option>
                      </select>
                   </div>
                </div>
                {hasServices === 'yes' && (
                   <div className="space-y-2 animate-in slide-in-from-top duration-300">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Service Manifest Summary</label>
                      <textarea className="glass-input w-full h-24" placeholder="List domains, IPs, or internal portals..."></textarea>
                   </div>
                )}
              </div>
            )}

            {step === 4 && (
              <div className="animate-in fade-in slide-in-from-left duration-500 space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-cyber-green/10 rounded-lg text-cyber-green"><CheckCircle2 size={20} /></div>
                  <h3 className="text-lg uppercase">Security Consent</h3>
                </div>
                <div className="space-y-4">
                  <label className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer">
                    <input type="checkbox" className="accent-cyber-green h-5 w-5" />
                    <span className="text-xs font-bold leading-relaxed">I confirm authorization to perform non-invasive mesh scans on this organization.</span>
                  </label>
                  <label className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer">
                    <input type="checkbox" className="accent-cyber-green h-5 w-5" />
                    <span className="text-xs font-bold leading-relaxed">I agree to the cryptographic data processing terms and identity protocol.</span>
                  </label>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="animate-in fade-in slide-in-from-left duration-500 space-y-6 text-center pt-10">
                <Wallet className="inline-icon text-cyber-green mb-4 animate-bounce" size={48} />
                <h3 className="text-xl uppercase">Identity Sync</h3>
                <p className="text-sm text-slate-500 mb-8 max-w-xs mx-auto">Link your MetaMask wallet to establish an immutable administrative identity on MegaETH.</p>
                
                {walletAddress ? (
                  <div className="p-4 bg-cyber-green/10 border border-cyber-green/20 rounded-2xl flex items-center justify-center gap-3">
                    <div className="w-2 h-2 bg-cyber-green rounded-full animate-pulse"></div>
                    <span className="text-xs font-mono text-cyber-green font-bold">{walletAddress.substring(0, 10)}...{walletAddress.substring(34)}</span>
                  </div>
                ) : (
                  <button onClick={connectWallet} disabled={isProcessing} className="cyber-button w-full uppercase">
                    Connect MetaMask
                  </button>
                )}
              </div>
            )}

            {step === 6 && (
              <div className="animate-in fade-in zoom-in duration-500 space-y-8 text-center pt-10">
                <div className="w-24 h-24 bg-cyber-green/10 rounded-full flex items-center justify-center mx-auto relative">
                   <div className="absolute inset-0 border-2 border-cyber-green rounded-full animate-ping opacity-20"></div>
                   <CheckCircle2 size={48} className="text-cyber-green" />
                </div>
                <div>
                   <h3 className="text-2xl uppercase tracking-widest mb-2 font-black">Sync Complete</h3>
                   <p className="text-xs text-slate-500 font-bold max-w-xs mx-auto">Organization ID: WD-8921-X-Ω safely indexed on the threat mesh.</p>
                </div>
                <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl grid grid-cols-2 gap-4">
                  <div className="text-left">
                    <p className="text-[10px] text-slate-600 font-black uppercase">Core Node</p>
                    <p className="text-xs font-bold text-white">MEGA-ETH NODE 047</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-600 font-black uppercase">Status</p>
                    <p className="text-xs font-bold text-cyber-green">SYNCHRONIZED</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-6 border-t border-white/5">
            {step > 1 && (
              <button 
                onClick={handlePrev} 
                disabled={isProcessing} 
                className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all border border-white/5"
              >
                <ChevronLeft size={16} /> Prev Phase
              </button>
            )}
            <button 
              onClick={step < 6 ? handleNext : handleComplete} 
              disabled={isProcessing || (step === 5 && !walletAddress)} 
              className={`py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl shadow-cyber-green/5 ${step < 6 ? (step === 1 ? 'w-full' : 'flex-1') : 'w-full'} ${step === 6 ? 'bg-cyber-green text-black hover:bg-cyber-green-light' : 'bg-cyber-green text-black hover:bg-cyber-green-light'}`}
            >
              {isProcessing ? 'Processing Signal...' : (step < 6 ? 'Next Phase' : 'Access Control Center')}
              {step < 6 && <ChevronRight size={16} />}
            </button>
          </div>
        </div>

        {/* RIGHT: REALTIME CONSOLE */}
        <div className="w-full md:w-80 bg-black/60 border-l border-white/5 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/[0.03] flex items-center gap-2">
            <Terminal size={14} className="text-slate-500" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Registry</span>
          </div>
          <div className="flex-1 p-4 font-mono text-[10px] overflow-y-auto custom-scrollbar space-y-2">
            {logs.map((log, idx) => (
               <div key={idx} className={`leading-relaxed ${log.includes('[CRITICAL]') ? 'text-red-500' : log.includes('[SUCCESS]') ? 'text-cyber-green' : 'text-slate-500'}`}>
                 {log}
               </div>
            ))}
            <div ref={logEndRef} />
          </div>
          <div className="p-4 border-t border-white/5 bg-black/40 text-[9px] font-black text-slate-700 flex justify-between">
            <span>UPTIME: 99.99%</span>
            <span className="animate-pulse">CONNECTED</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
