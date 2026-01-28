
import React, { useState, useEffect, useMemo } from 'react';
import { X, User, Phone, Wallet, MapPin, ClipboardList, Trash2, Calendar, ShieldCheck, Key, LogOut, ChevronRight, CreditCard, CheckCircle2, AlertCircle, Sparkles, Filter, Search } from 'lucide-react';
import { ConversationSession, SubscriptionInfo } from '../types';

interface AdminPortalProps {
  onClose: () => void;
}

const HISTORY_KEY = 'arible_conversation_history';
const SUBSCRIPTION_KEY = 'arible_subscription_status';
const ADMIN_PASSWORD = 'aribLe_sa_2025';

const AdminPortal: React.FC<AdminPortalProps> = ({ onClose }) => {
  const [sessions, setSessions] = useState<ConversationSession[]>([]);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'leads' | 'billing'>('leads');
  const [selectedSession, setSelectedSession] = useState<ConversationSession | null>(null);
  
  // Filter States
  const [dateFilter, setDateFilter] = useState<'all' | '24h' | '7d' | '30d'>('all');
  const [interestFilter, setInterestFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [subscription, setSubscription] = useState<SubscriptionInfo>({
    status: 'trial',
    expiryDate: Date.now() + 7 * 24 * 60 * 60 * 1000,
    planName: 'Basic Trial'
  });

  useEffect(() => {
    const savedLeads = localStorage.getItem(HISTORY_KEY);
    if (savedLeads) setSessions(JSON.parse(savedLeads));

    const savedSub = localStorage.getItem(SUBSCRIPTION_KEY);
    if (savedSub) {
      setSubscription(JSON.parse(savedSub));
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthorized(true);
      setError('');
    } else {
      setError('Invalid Access Key');
    }
  };

  const filteredSessions = useMemo(() => {
    return sessions.filter(s => {
      // Search Filter
      const searchStr = `${s.leadData?.name} ${s.leadData?.contact} ${s.summary}`.toLowerCase();
      if (searchQuery && !searchStr.includes(searchQuery.toLowerCase())) return false;

      // Interest Filter
      if (interestFilter !== 'all' && s.leadData?.interest?.toLowerCase() !== interestFilter.toLowerCase()) return false;

      // Date Filter
      const now = Date.now();
      const sessionTime = s.startTime;
      if (dateFilter === '24h' && now - sessionTime > 24 * 60 * 60 * 1000) return false;
      if (dateFilter === '7d' && now - sessionTime > 7 * 24 * 60 * 60 * 1000) return false;
      if (dateFilter === '30d' && now - sessionTime > 30 * 24 * 60 * 60 * 1000) return false;

      return true;
    });
  }, [sessions, searchQuery, interestFilter, dateFilter]);

  const handlePaystackPayment = () => {
    const handler = (window as any).PaystackPop.setup({
      key: 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 
      email: 'billing@aribleproperties.com',
      amount: 57000 * 100, 
      currency: 'NGN',
      callback: (response: any) => {
        const newSub: SubscriptionInfo = {
          status: 'active',
          expiryDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
          planName: 'Professional Monthly'
        };
        setSubscription(newSub);
        localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(newSub));
      },
      onClose: () => {}
    });
    handler.openIframe();
  };

  const deleteSession = (id: string) => {
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    if (selectedSession?.id === id) setSelectedSession(null);
  };

  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 bg-emerald-950/95 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
          <div className="p-10 space-y-8 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-[30px] flex items-center justify-center mx-auto text-emerald-600">
              <ShieldCheck size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold text-gray-900">Staff Portal</h2>
              <p className="text-gray-500 text-sm font-medium">Please enter your authorization key to view leads.</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-1">Access Key</label>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoFocus
                    className="w-full bg-gray-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl py-4 pl-12 pr-4 transition-all text-sm font-bold"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              {error && <p className="text-xs text-red-500 font-bold animate-pulse">{error}</p>}
              <button className="w-full bg-emerald-700 text-white font-black uppercase tracking-[0.2em] py-4 rounded-2xl shadow-xl shadow-emerald-200 hover:bg-emerald-800 transition-all active:scale-95">
                Verify Identity
              </button>
            </form>
            <button onClick={onClose} className="text-xs text-gray-400 font-bold hover:text-gray-600 transition-colors">Cancel Access</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-100 z-[100] flex flex-col animate-in fade-in duration-300">
      {/* Admin Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-4">
            <div className="bg-emerald-600 p-2.5 rounded-xl text-white shadow-lg">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="text-lg font-serif font-bold text-gray-900 leading-none">Arible Admin</h2>
              <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mt-1">Management Portal</p>
            </div>
          </div>
          
          <nav className="flex items-center space-x-1 bg-gray-100 p-1 rounded-2xl">
            <button 
              onClick={() => setActiveTab('leads')}
              className={`flex items-center space-x-2 px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'leads' ? 'bg-white text-emerald-900 shadow-sm' : 'text-gray-500 hover:text-emerald-600'}`}
            >
              <ClipboardList size={14} /> <span>Lead Database</span>
            </button>
            <button 
              onClick={() => setActiveTab('billing')}
              className={`flex items-center space-x-2 px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'billing' ? 'bg-white text-emerald-900 shadow-sm' : 'text-gray-500 hover:text-emerald-600'}`}
            >
              <CreditCard size={14} /> <span>Billing & SAAS</span>
            </button>
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center space-x-2 ${subscription.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
            <span className={`w-2 h-2 rounded-full ${subscription.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
            <span>{subscription.status} Plan</span>
          </div>
          <button onClick={() => setIsAuthorized(false)} className="flex items-center space-x-2 text-gray-400 hover:text-gray-600 font-bold text-xs transition-colors">
            <LogOut size={16} /> <span>Lock System</span>
          </button>
          <button onClick={onClose} className="bg-gray-100 p-2.5 rounded-xl hover:bg-gray-200 transition-colors"><X size={20} /></button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'leads' ? (
          <div className="h-full flex flex-col lg:flex-row">
            {/* Left Sidebar: Session List */}
            <div className="w-full lg:w-[450px] bg-white border-r border-gray-200 flex flex-col shrink-0">
              <div className="p-6 border-b border-gray-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Database Filters</h3>
                  <button onClick={() => { setSearchQuery(''); setInterestFilter('all'); setDateFilter('all'); }} className="text-[10px] font-bold text-emerald-600 hover:underline">Reset</button>
                </div>
                
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search by name or contact..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-50 border border-transparent focus:border-emerald-200 rounded-xl py-2.5 pl-9 pr-3 text-[11px] font-medium outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select 
                    value={interestFilter} 
                    onChange={(e) => setInterestFilter(e.target.value)}
                    className="bg-gray-50 text-[11px] font-bold border border-transparent focus:border-emerald-200 rounded-xl py-2 px-3 outline-none"
                  >
                    <option value="all">All Interests</option>
                    <option value="lands">Lands</option>
                    <option value="houses">Houses</option>
                    <option value="investment">Investment</option>
                    <option value="luxury">Luxury</option>
                  </select>
                  <select 
                    value={dateFilter} 
                    onChange={(e) => setDateFilter(e.target.value as any)}
                    className="bg-gray-50 text-[11px] font-bold border border-transparent focus:border-emerald-200 rounded-xl py-2 px-3 outline-none"
                  >
                    <option value="all">Any Date</option>
                    <option value="24h">Last 24h</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                  </select>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {filteredSessions.length === 0 ? (
                  <div className="p-20 text-center space-y-4">
                    <ClipboardList size={32} className="mx-auto text-gray-200" />
                    <p className="text-gray-400 text-sm font-medium">No matching leads found.</p>
                  </div>
                ) : (
                  filteredSessions.map((s) => (
                    <div 
                      key={s.id} 
                      onClick={() => setSelectedSession(s)}
                      className={`p-6 border-b border-gray-50 cursor-pointer transition-all hover:bg-emerald-50/50 relative group ${selectedSession?.id === s.id ? 'bg-emerald-50 border-l-4 border-l-emerald-600' : ''}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-bold text-gray-900">{s.leadData?.name || 'Inquiry Reference'}</p>
                        <span className="text-[9px] text-gray-400 font-bold">{new Date(s.startTime).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-1 italic">"{s.summary}"</p>
                      <div className="mt-3 flex items-center space-x-3">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${s.leadData?.interest ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                          {s.leadData?.interest || 'General'}
                        </span>
                        {s.leadData?.urgency && (
                           <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${s.leadData.urgency.toLowerCase() === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                            {s.leadData.urgency} Urgency
                          </span>
                        )}
                      </div>
                      <ChevronRight size={14} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-all ${selectedSession?.id === s.id ? 'text-emerald-600 translate-x-1' : 'text-gray-200'}`} />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Content: Lead Details */}
            <div className="flex-1 bg-gray-50/50 overflow-y-auto p-12">
              {selectedSession ? (
                <div className="max-w-3xl mx-auto space-y-12 animate-in slide-in-from-right-4 duration-300">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h1 className="text-3xl font-serif font-bold text-gray-900">{selectedSession.leadData?.name || 'Lead Details'}</h1>
                      <p className="text-emerald-600 font-black text-xs uppercase tracking-widest">Captured via Arible AI on {new Date(selectedSession.startTime).toLocaleString()}</p>
                    </div>
                    <button onClick={() => deleteSession(selectedSession.id)} className="flex items-center space-x-2 text-red-400 hover:text-red-600 font-bold text-xs px-4 py-2 hover:bg-red-50 rounded-xl transition-all">
                      <Trash2 size={16} /> <span>Delete</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      { icon: Phone, label: 'Contact Info', value: selectedSession.leadData?.contact },
                      { icon: Wallet, label: 'Budget Estimate', value: selectedSession.leadData?.budget },
                      { icon: MapPin, label: 'Location Goal', value: selectedSession.leadData?.locationPreference },
                      { icon: User, label: 'Urgency Level', value: selectedSession.leadData?.urgency },
                      { icon: ClipboardList, label: 'Asset Type', value: selectedSession.leadData?.interest }
                    ].map((item, i) => (
                      <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-2">
                        <div className="flex items-center text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                          <item.icon size={12} className="mr-2" /> {item.label}
                        </div>
                        <p className="text-sm font-bold text-gray-800">{item.value || 'N/A'}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-emerald-900 text-white p-8 rounded-[40px] shadow-xl relative overflow-hidden">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400 mb-4">AI Insight Summary</h4>
                    <p className="text-lg font-medium leading-relaxed italic relative z-10">"{selectedSession.leadData?.summary}"</p>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Full Conversation Transcript</h4>
                    <div className="space-y-4">
                      {selectedSession.transcripts.map((t, idx) => (
                        <div key={idx} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-4 rounded-3xl text-sm ${t.role === 'user' ? 'bg-emerald-100 text-emerald-900 rounded-tr-none' : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'}`}>
                            {t.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-30">
                  <ClipboardList size={64} />
                  <p className="text-xl font-serif font-bold">Select a lead to analyze client requirements.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Billing Tab */
          <div className="h-full bg-gray-50 overflow-y-auto p-12">
            <div className="max-w-4xl mx-auto space-y-12">
              <div className="space-y-4">
                <h1 className="text-4xl font-serif font-bold text-gray-900">SAAS Billing & Subscription</h1>
                <p className="text-gray-500">Manage your company's monthly subscription for the Arible AI platform.</p>
              </div>

              {/* Current Status Card */}
              <div className="bg-white p-8 rounded-[40px] border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center space-x-6">
                  <div className={`p-6 rounded-[32px] ${subscription.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                    <CreditCard size={40} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{subscription.planName}</h3>
                    <p className="text-sm text-gray-500">
                      {subscription.status === 'active' ? 'Subscription is current' : 'Action required: Trial expiring soon'}
                    </p>
                  </div>
                </div>
                <div className="text-center md:text-right space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Renewal Date</p>
                  <p className="text-xl font-bold text-gray-900">{new Date(subscription.expiryDate).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Plans */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-emerald-900 text-white p-10 rounded-[40px] shadow-2xl space-y-8 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform"><Sparkles size={120} /></div>
                  <div className="space-y-2">
                    <div className="inline-block px-4 py-1 bg-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest">Recommended</div>
                    <h3 className="text-3xl font-serif font-bold">Professional</h3>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-4xl font-bold">₦57,000</span>
                      <span className="text-emerald-400 font-medium">/month</span>
                    </div>
                  </div>
                  <ul className="space-y-4 text-emerald-100 text-sm">
                    <li className="flex items-center space-x-3"><CheckCircle2 size={18} className="text-emerald-400" /> <span>Unlimited AI Conversations</span></li>
                    <li className="flex items-center space-x-3"><CheckCircle2 size={18} className="text-emerald-400" /> <span>Lead Extraction & Summary</span></li>
                    <li className="flex items-center space-x-3"><CheckCircle2 size={18} className="text-emerald-400" /> <span>Real-time Video Property Cards</span></li>
                    <li className="flex items-center space-x-3"><CheckCircle2 size={18} className="text-emerald-400" /> <span>Advanced Staff Reporting</span></li>
                  </ul>
                  <button 
                    onClick={handlePaystackPayment}
                    className="w-full bg-white text-emerald-950 font-black uppercase tracking-[0.2em] py-5 rounded-3xl shadow-xl hover:bg-emerald-50 transition-all active:scale-95 flex items-center justify-center space-x-3"
                  >
                    <span>Activate with Paystack</span>
                    <ChevronRight size={18} />
                  </button>
                </div>

                <div className="bg-white p-10 rounded-[40px] border border-gray-200 space-y-8">
                  <div className="space-y-2">
                    <h3 className="text-3xl font-serif font-bold text-gray-900">Standard</h3>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-4xl font-bold text-gray-900">₦10,000</span>
                      <span className="text-gray-400 font-medium">/month</span>
                    </div>
                  </div>
                  <ul className="space-y-4 text-gray-500 text-sm">
                    <li className="flex items-center space-x-3"><CheckCircle2 size={18} className="text-emerald-600" /> <span>Limited to 100 Conversations</span></li>
                    <li className="flex items-center space-x-3"><CheckCircle2 size={18} className="text-emerald-600" /> <span>Basic Lead Storage</span></li>
                    <li className="flex items-center space-x-3"><CheckCircle2 size={18} className="text-emerald-600" /> <span>Email Support</span></li>
                  </ul>
                  <button className="w-full bg-gray-100 text-gray-400 font-black uppercase tracking-[0.2em] py-5 rounded-3xl cursor-not-allowed">
                    Downgrade
                  </button>
                </div>
              </div>

              {/* Payment Info */}
              <div className="bg-amber-50 border border-amber-100 p-6 rounded-[32px] flex items-start space-x-4">
                <AlertCircle className="text-amber-600 flex-shrink-0" size={24} />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-amber-900">Paystack Secure Checkout</p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Payments are processed securely via Paystack. Your subscription will renew automatically. 
                    Taxes may apply based on your corporate registration in Nigeria.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPortal;
