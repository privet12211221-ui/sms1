import React, { useState, useEffect } from 'react';
import { 
  Send, 
  History, 
  Settings, 
  CheckCircle2, 
  XCircle, 
  Copy, 
  ExternalLink,
  Smartphone,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SentMessage {
  id: string;
  to: string;
  body: string;
  status: string;
  timestamp: string;
}

interface ConfigStatus {
  twilioConfigured: boolean;
  apiKeyRequired: boolean;
}

export default function App() {
  const [to, setTo] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [history, setHistory] = useState<SentMessage[]>([]);
  const [config, setConfig] = useState<ConfigStatus | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'api'>('dashboard');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchConfig();
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      const data = await res.json();
      setConfig(data);
    } catch (err) {
      console.error('Failed to fetch config', err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to || !message) return;

    setIsSending(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, message }),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMessage({ type: 'success', text: `Message sent! SID: ${data.sid}` });
        setTo('');
        setMessage('');
        fetchHistory();
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'Failed to send message' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error occurred' });
    } finally {
      setIsSending(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add a toast here
  };

  const apiUrl = `${window.location.origin}/api/send?to=PHONE&message=TEXT&key=YOUR_KEY`;

  return (
    <div className="min-h-screen bg-bg text-text-primary font-sans selection:bg-accent-dim selection:text-accent">
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-panel border-b border-border z-50 px-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-accent-dim p-2 rounded border border-accent/20">
            <Smartphone className="text-accent size-5" />
          </div>
          <h1 className="font-mono font-bold text-2xl tracking-[2px] text-accent drop-shadow-[0_0_15px_rgba(0,255,156,0.2)]">SMS_LINK.GW</h1>
        </div>
        
        <div className="hidden md:flex items-center gap-0.5 bg-black p-1 rounded border border-border">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all ${activeTab === 'dashboard' ? 'bg-accent text-black shadow-[0_0_20px_rgba(0,255,156,0.3)]' : 'text-text-secondary hover:text-text-primary'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all ${activeTab === 'history' ? 'bg-accent text-black shadow-[0_0_20px_rgba(0,255,156,0.3)]' : 'text-text-secondary hover:text-text-primary'}`}
          >
            History
          </button>
          <button 
            onClick={() => setActiveTab('api')}
            className={`px-5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all ${activeTab === 'api' ? 'bg-accent text-black shadow-[0_0_20px_rgba(0,255,156,0.3)]' : 'text-text-secondary hover:text-text-primary'}`}
          >
            API Docs
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 bg-accent-dim px-4 py-2 rounded border border-accent/50 outline outline-4 outline-accent/5">
            <div className={`size-2.5 rounded-full ${config?.twilioConfigured ? 'bg-accent animate-pulse shadow-[0_0_10px_#00FF9C]' : 'bg-error animate-pulse shadow-[0_0_10px_#FF4444]'}`} />
            <span className="text-[11px] font-bold tracking-widest uppercase text-accent">
              {config?.twilioConfigured ? 'GATEWAY ACTIVE' : 'SYSTEM OFFLINE'}
            </span>
          </div>
        </div>
      </nav>

      <main className="pt-28 pb-12 max-w-7xl mx-auto px-10">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8 h-[calc(100vh-180px)]"
            >
              {/* Left Panel: Gateway Configuration & Stats */}
              <div className="panel bg-panel border border-border rounded-lg flex flex-col overflow-hidden">
                <div className="p-4 border-b border-border bg-black/20">
                  <span className="text-[11px] font-bold uppercase tracking-[1px] text-text-secondary">Gateway Configuration</span>
                </div>
                
                <div className="flex-1 overflow-y-auto">
                  <div className="p-6 border-b border-border space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-text-secondary">HTTP Endpoint</label>
                    <div className="bg-black p-3 rounded border border-border font-mono text-sm text-accent break-all">
                      {window.location.origin}/api/sms
                    </div>
                  </div>

                  <div className="p-6 border-b border-border space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-text-secondary">Auth Protocol</label>
                    <div className="bg-black p-3 rounded border border-border font-mono text-sm text-accent break-all">
                      {config?.apiKeyRequired ? 'sk-592a...f92' : 'NOT SECURED'}
                    </div>
                  </div>

                  <div className="p-6 border-b border-border">
                    <label className="text-[10px] uppercase tracking-widest text-text-secondary mb-3 block">Network Stats</label>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-black p-3 rounded border border-border">
                        <div className="text-lg font-bold font-mono">{history.length}</div>
                        <div className="text-[9px] uppercase tracking-wider text-text-secondary">Sent</div>
                      </div>
                      <div className="bg-black p-3 rounded border border-border">
                        <div className="text-lg font-bold font-mono">0</div>
                        <div className="text-[9px] uppercase tracking-wider text-text-secondary">Queued</div>
                      </div>
                      <div className="bg-black p-3 rounded border border-border">
                        <div className="text-lg font-bold font-mono text-accent">12ms</div>
                        <div className="text-[9px] uppercase tracking-wider text-text-secondary">Latency</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    {!config?.twilioConfigured ? (
                      <div className="bg-error/10 rounded-lg p-5 border border-error/30">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="text-error size-4" />
                          <h4 className="font-bold text-error text-xs uppercase tracking-wider">Critical: Config Error</h4>
                        </div>
                        <p className="text-text-secondary text-[11px] leading-relaxed">
                          Twilio credentials missing. Configure environment variables to enable gateway core.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-accent/5 rounded-lg p-5 border border-accent/20">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="text-accent size-4" />
                          <h4 className="font-bold text-accent text-xs uppercase tracking-wider">Environment: Stable</h4>
                        </div>
                        <p className="text-text-secondary text-[11px] leading-relaxed">
                          All systems functional. Service is listening for incoming URL-based requests.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Sending & History */}
              <div className="space-y-8 flex flex-col h-full overflow-hidden">
                {/* Manual Trigger Panel */}
                <div className="panel bg-panel border border-border rounded-lg p-8">
                  <div className="mb-8 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold uppercase tracking-wider mb-1">Manual Packet Transfer</h2>
                      <p className="text-text-secondary text-[11px] tracking-wide uppercase">Broadcast manual SMS through gateway relay</p>
                    </div>
                    <div className="bg-black px-3 py-1.5 rounded border border-border flex items-center gap-2">
                      <div className="size-1.5 rounded-full bg-accent animate-ping" />
                      <span className="text-[10px] font-mono text-text-secondary">READY</span>
                    </div>
                  </div>

                  <form onSubmit={handleSend} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Target Recipient</label>
                      <input 
                        type="tel"
                        placeholder="+0 000 000-00-00"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        className="w-full bg-black px-5 py-4 rounded border border-border focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all font-mono text-accent placeholder:text-border"
                        required
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Payload Content</label>
                      <div className="relative">
                        <input 
                          placeholder="ENTER STRING PAYLOAD..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full bg-black px-5 py-4 rounded border border-border focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all font-mono text-accent placeholder:text-border"
                          required
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono text-border">
                          {message.length}/160
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <button 
                        type="submit"
                        disabled={isSending || !config?.twilioConfigured}
                        className="w-full bg-accent hover:bg-white disabled:bg-border text-black font-black uppercase tracking-[4px] py-4 rounded transition-all flex items-center justify-center gap-4 group"
                      >
                        {isSending ? (
                          <div className="size-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                        ) : (
                          <>
                            INITIALIZE BROADCAST
                            <Send size={18} className="group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {statusMessage && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`mt-6 p-4 rounded border flex items-start gap-4 ${statusMessage.type === 'success' ? 'bg-accent/5 border-accent/20 text-accent' : 'bg-error/5 border-error/20 text-error'}`}
                    >
                      {statusMessage.type === 'success' ? <CheckCircle2 size={16} className="mt-0.5" /> : <XCircle size={16} className="mt-0.5" />}
                      <span className="text-[11px] font-mono uppercase tracking-wider leading-relaxed">{statusMessage.text}</span>
                    </motion.div>
                  )}
                </div>

                {/* Activity Log Style List */}
                <div className="panel bg-panel border border-border rounded-lg flex-1 flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-border bg-black/20">
                    <span className="text-[11px] font-bold uppercase tracking-[1px] text-text-secondary">Activity Log Stream</span>
                  </div>
                  
                  <div className="flex-1 overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-black/40 text-[9px] uppercase tracking-[2px] text-text-secondary font-black border-b border-border">
                          <th className="px-6 py-4">TIMESTAMP</th>
                          <th className="px-6 py-4">RECIPIENT</th>
                          <th className="px-6 py-4">PAYLOAD</th>
                          <th className="px-6 py-4 text-right">STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="font-mono text-[11px]">
                        {history.map((msg) => (
                          <tr key={msg.id} className="border-b border-border hover:bg-white/5 transition-colors group">
                            <td className="px-6 py-3 text-text-secondary">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour12: false })}
                            </td>
                            <td className="px-6 py-3 font-bold group-hover:text-accent transition-colors">{msg.to}</td>
                            <td className="px-6 py-3 text-text-secondary max-w-xs truncate">{msg.body}</td>
                            <td className="px-6 py-3 text-right">
                              <span className={`font-bold ${msg.status === 'delivered' || msg.status === 'sent' ? 'text-accent' : 'text-error'}`}>
                                {msg.status.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {history.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-border uppercase tracking-[2px]">
                              EMPTY LOG BUFFER
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="panel bg-panel border border-border rounded-lg overflow-hidden h-[calc(100vh-180px)] flex flex-col"
            >
              <div className="p-8 border-b border-border flex items-center justify-between bg-black/20">
                <div>
                  <h2 className="text-xl font-bold uppercase tracking-wider">Historical Packet Logs</h2>
                  <p className="text-text-secondary text-[11px] tracking-wide uppercase">Permanent record of all transmission attempts</p>
                </div>
                <button 
                  onClick={() => setHistory([])}
                  className="px-4 py-2 bg-error/10 border border-error/30 text-error text-[10px] font-bold uppercase tracking-widest hover:bg-error hover:text-black transition-all"
                >
                  PURGE BUFFER
                </button>
              </div>
              <div className="flex-1 overflow-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-black text-[10px] uppercase tracking-[3px] text-text-secondary font-black border-b border-border sticky top-0 z-10">
                      <th className="px-10 py-5">UID</th>
                      <th className="px-10 py-5">RECIPIENT</th>
                      <th className="px-10 py-5">PACKET BODY</th>
                      <th className="px-10 py-5 text-right">TIMESTAMP</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-xs">
                    {history.map((msg) => (
                      <tr key={msg.id} className="border-b border border-border/50 hover:bg-accent/5 transition-colors group">
                        <td className="px-10 py-5 text-text-secondary truncate max-w-[100px]">{msg.id}</td>
                        <td className="px-10 py-5 font-bold group-hover:text-accent">{msg.to}</td>
                        <td className="px-10 py-5 text-text-secondary">{msg.body}</td>
                        <td className="px-10 py-5 text-right text-text-secondary whitespace-nowrap">
                          {new Date(msg.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'api' && (
            <motion.div 
              key="api"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8"
            >
              <div className="panel bg-panel border border-border rounded-lg p-10 space-y-12">
                <div>
                  <h2 className="text-4xl font-black text-white italic tracking-tighter mb-4">API CORE PROTOCOL</h2>
                  <p className="text-text-secondary leading-relaxed uppercase text-[11px] tracking-[1px]">
                    Technical specification for remote packet transmission via HTTP/1.1
                  </p>
                </div>

                <div className="space-y-10">
                  <section className="space-y-4">
                    <h3 className="font-bold text-xs uppercase tracking-[3px] text-accent flex items-center gap-3">
                      <span className="size-2 bg-accent shadow-[0_0_8px_#00FF9C]" />
                      Transmission Endpoint
                    </h3>
                    <div className="bg-black rounded p-8 border border-border relative group overflow-hidden">
                      <div className="absolute top-0 right-0 px-3 py-1 bg-accent text-black text-[9px] font-bold tracking-widest">GET/POST</div>
                      <code className="text-accent font-mono text-base break-all">
                        {apiUrl}
                      </code>
                      <button 
                        onClick={() => copyToClipboard(apiUrl)}
                        className="absolute right-6 bottom-6 p-2 bg-panel border border-border transition-colors group-hover:bg-accent group-hover:text-black"
                      >
                        <Copy size={20} />
                      </button>
                    </div>
                  </section>

                  <section className="space-y-6">
                    <h3 className="font-bold text-xs uppercase tracking-[3px] text-accent flex items-center gap-3">
                      <span className="size-2 bg-accent shadow-[0_0_8px_#00FF9C]" />
                      Parameter Map
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[
                        { k: 'to', d: 'Packet destination ID (E.164 format).' },
                        { k: 'message', d: 'UTF-8 encoded string payload.' },
                        { k: 'key', d: 'Cryptographic authentication token.' }
                      ].map(item => (
                        <div key={item.k} className="p-6 bg-black border border-border rounded hover:border-accent/40 transition-colors">
                          <div className="font-mono text-[11px] font-bold text-accent mb-3 block">[{item.k}]</div>
                          <p className="text-[10px] text-text-secondary uppercase leading-relaxed tracking-wider">{item.d}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>

              <div className="space-y-8">
                <div className="panel bg-[#00FF9C] p-8 text-black rounded-lg">
                  <h4 className="font-black text-sm uppercase tracking-[4px] mb-4">Authentication Required</h4>
                  <p className="text-[11px] font-bold leading-relaxed uppercase">
                    Protocol requires an active GATEWAY_API_KEY. Transmission without valid sk-token will result in 401: Unauthorized error response.
                  </p>
                </div>

                <div className="panel bg-panel border border-border p-8 rounded-lg space-y-4">
                  <label className="text-[10px] uppercase tracking-widest text-text-secondary">System Info</label>
                  <div className="space-y-3 font-mono text-[11px] uppercase">
                    <div className="flex justify-between border-b border-border/50 pb-2">
                      <span className="text-text-secondary">Uptime</span>
                      <span className="text-accent">124h 12m</span>
                    </div>
                    <div className="flex justify-between border-b border-border/50 pb-2">
                      <span className="text-text-secondary">Version</span>
                      <span className="text-accent">v2.4.0-STABLE</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Relay</span>
                      <span className="text-accent text-right">Twilio Global Network</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer bar matches design */}
      <footer className="fixed bottom-0 left-0 right-0 h-10 bg-[#080808] border-t border-border px-10 flex items-center justify-between text-[11px] text-text-secondary uppercase tracking-[1px] z-50">
        <div className="flex gap-8">
          <div className="flex gap-2">DEVICE:<span className="text-white">Pixel 7 Pro</span></div>
          <div className="flex gap-2">SIGNAL:<span className="text-white">LTE / -84dBm</span></div>
          <div className="flex gap-2">PLATFORM:<span className="text-white">NODE V22</span></div>
        </div>
        <div className="bg-accent/10 px-3 py-0.5 rounded text-accent font-black border border-accent/20">
          STABLE_BUILD_4021
        </div>
      </footer>
    </div>
  );

}
