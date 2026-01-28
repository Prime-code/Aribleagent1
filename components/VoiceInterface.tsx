
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from '@google/genai';
import { MessageSquare, X, Loader2, Send, Trash2, MapPin, Bed, Bath, Calendar, Sparkles, Image as ImageIcon, Film, Clock, ChevronLeft, UserCheck, ZoomIn, Play, Bot, User, PhoneCall, Mail, ExternalLink, ShieldCheck } from 'lucide-react';
import { SYSTEM_INSTRUCTION, MOCK_PROPERTIES } from '../constants';
import { Transcript, ConversationSession, LeadData, Property, TransferOptions } from '../types';

interface VoiceInterfaceProps {
  onClose: () => void;
  autoStart?: boolean;
}

const HISTORY_KEY = 'arible_conversation_history';
const CHAR_LIMIT = 500;

const showPropertiesTool: FunctionDeclaration = {
  name: 'show_properties',
  description: 'Display one or more real estate properties to the user based on their interest.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        description: 'The type of property to show: "lands", "houses", "investment", or "luxury".',
        enum: ['lands', 'houses', 'investment', 'luxury', 'all']
      },
      propertyId: {
        type: Type.STRING,
        description: 'Optional: ID of a specific property to show if the user asked for it.'
      }
    },
    required: ['category']
  }
};

const transferToHumanTool: FunctionDeclaration = {
  name: 'transfer_to_human',
  description: 'Initiate a transfer to a human consultant via WhatsApp, Email, or Phone.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      method: {
        type: Type.STRING,
        description: 'The preferred method of contact: "whatsapp", "email", "phone", or "all".',
        enum: ['whatsapp', 'email', 'phone', 'all']
      },
      reason: {
        type: Type.STRING,
        description: 'A brief reason for the transfer to provide context to the agent.'
      }
    },
    required: ['method']
  }
};

const SUGGESTIONS = [
  { label: 'Show me lands', icon: MapPin },
  { label: 'Investment ROI', icon: Sparkles },
  { label: 'Property videos', icon: Film },
  { label: 'Speak to a human', icon: UserCheck }
];

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'live' | 'history'>('live');
  const [isTyping, setIsTyping] = useState(false);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [textInput, setTextInput] = useState('');
  const [history, setHistory] = useState<ConversationSession[]>([]);
  const [selectedHistory, setSelectedHistory] = useState<ConversationSession | null>(null);
  const [zoomedMedia, setZoomedMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  
  const chatRef = useRef<any>(null);
  const transcriptScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) setHistory(JSON.parse(saved));
    
    // Initialize Chat
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatRef.current = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ functionDeclarations: [showPropertiesTool, transferToHumanTool] }]
      }
    });

    // Initial greeting
    setTranscripts([{
      role: 'assistant',
      text: "Hello! I'm Arible AI, your personal property consultant. I'm here to help you navigate Enugu's prime real estate market with strategic insights. What can I help you discover today?",
      timestamp: Date.now()
    }]);
  }, []);

  useEffect(() => {
    if (transcriptScrollRef.current && activeTab === 'live') {
      transcriptScrollRef.current.scrollTo({
        top: transcriptScrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [transcripts, isTyping, activeTab]);

  const extractLeadData = async (chatTranscripts: Transcript[]): Promise<LeadData | undefined> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Task: Act as a Real Estate CRM analyst. Analyze the following conversation.
      
      Conversation Data:
      ${chatTranscripts.map(t => `${t.role.toUpperCase()}: ${t.text}`).join('\n')}

      Extract fields: Name, Contact, Interest, Budget, Urgency, Location, Summary.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              contact: { type: Type.STRING },
              interest: { type: Type.STRING },
              budget: { type: Type.STRING },
              locationPreference: { type: Type.STRING },
              urgency: { type: Type.STRING },
              summary: { type: Type.STRING }
            }
          }
        }
      });
      const text = response.text;
      if (text) return JSON.parse(text) as LeadData;
    } catch (e) {
      console.error("Lead extraction failed:", e);
    }
    return undefined;
  };

  const saveSessionToHistory = useCallback(async (newTranscripts: Transcript[]) => {
    if (newTranscripts.length < 2) return;
    const leadData = await extractLeadData(newTranscripts);
    const newSession: ConversationSession = {
      id: Date.now().toString(),
      startTime: Date.now(),
      transcripts: newTranscripts,
      summary: leadData?.summary || newTranscripts.find(t => t.role === 'assistant')?.text.slice(0, 60) + '...',
      leadData: leadData
    };
    const saved = localStorage.getItem(HISTORY_KEY);
    const savedSessions = saved ? JSON.parse(saved) : [];
    const updated = [newSession, ...savedSessions].slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    setHistory(updated);
  }, []);

  const handleSendMessage = async (customText?: string) => {
    const message = (customText || textInput).trim();
    if (!message || isTyping) return;

    const userMessage: Transcript = { role: 'user', text: message, timestamp: Date.now() };
    setTranscripts(prev => [...prev, userMessage]);
    setTextInput('');
    setIsTyping(true);

    try {
      const responseStream = await chatRef.current.sendMessageStream({ message });
      let fullAssistantText = '';
      let propertyToShow: Property | undefined;
      let transferToHuman: TransferOptions | undefined;

      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        
        if (c.functionCalls) {
          for (const fc of c.functionCalls) {
            if (fc.name === 'show_properties') {
              const args = fc.args as any;
              if (args.propertyId) {
                propertyToShow = MOCK_PROPERTIES.find(p => p.id === args.propertyId);
              } else {
                if (args.category === 'lands') propertyToShow = MOCK_PROPERTIES.find(p => p.beds === 0);
                else if (args.category === 'houses') propertyToShow = MOCK_PROPERTIES.find(p => p.beds > 0 && p.beds < 5);
                else if (args.category === 'luxury') propertyToShow = MOCK_PROPERTIES.find(p => p.beds >= 5);
                else if (args.category === 'investment') propertyToShow = MOCK_PROPERTIES.find(p => p.title.toLowerCase().includes('flip'));
                else propertyToShow = MOCK_PROPERTIES[0];
              }
            } else if (fc.name === 'transfer_to_human') {
              const args = fc.args as any;
              transferToHuman = {
                whatsapp: "https://wa.me/2347030033559",
                phone: "tel:+2347030033559",
                email: "mailto:sales@aribleproperties.com",
                message: args.reason || "I'd like to transfer you to our expert consultants for final negotiation."
              };
            }
          }
        }
        
        fullAssistantText += c.text || '';
      }

      setTranscripts(prev => [...prev, {
        role: 'assistant',
        text: fullAssistantText,
        timestamp: Date.now(),
        property: propertyToShow,
        transferOptions: transferToHuman
      }]);
    } catch (err) {
      console.error(err);
      setTranscripts(prev => [...prev, { role: 'assistant', text: "I'm sorry, I encountered a connection error. Please try again.", timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClose = async () => {
    if (transcripts.length > 2) await saveSessionToHistory(transcripts);
    onClose();
  };

  const deleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = history.filter(h => h.id !== id);
    setHistory(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    if (selectedHistory?.id === id) setSelectedHistory(null);
  };

  return (
    <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-md z-[60] flex items-end md:items-center justify-center p-0 md:p-4">
      {zoomedMedia && (
        <div className="fixed inset-0 z-[110] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-300" onClick={() => setZoomedMedia(null)}>
          <button title="Close Media" className="absolute top-8 right-8 text-white/50 hover:text-white bg-white/10 p-4 rounded-full z-[120] transition-colors"><X size={32} /></button>
          <div className="relative w-full max-w-5xl aspect-video rounded-[40px] overflow-hidden shadow-2xl bg-black" onClick={(e) => e.stopPropagation()}>
            {zoomedMedia.type === 'video' ? <video src={zoomedMedia.url} className="w-full h-full object-contain" autoPlay controls loop playsInline /> : <img src={zoomedMedia.url} className="w-full h-full object-contain" alt="Zoomed" />}
          </div>
        </div>
      )}

      <div className="bg-white w-full max-w-4xl h-[100vh] md:h-[850px] md:rounded-[48px] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
        <div className="px-8 py-6 flex items-center justify-between bg-emerald-950 text-white shrink-0 border-b border-emerald-900/50">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-900/50 animate-pulse-slow">
                <Bot size={24} className="text-white" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl tracking-tight leading-none">Arible AI Consultant</h3>
                <div className="flex items-center space-x-1.5 mt-1.5">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">Active Negotiation</span>
                </div>
              </div>
            </div>
            <nav className="hidden sm:flex items-center space-x-1 bg-white/5 p-1 rounded-2xl">
              <button title="Current Chat" onClick={() => setActiveTab('live')} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'live' ? 'bg-white text-emerald-950 shadow-md' : 'text-white/40 hover:text-white/70'}`}>Live Agent</button>
              <button title="Inquiry History" onClick={() => setActiveTab('history')} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-white text-emerald-950 shadow-md' : 'text-white/40 hover:text-white/70'}`}>History</button>
            </nav>
          </div>
          <button title="Exit Chat" onClick={handleClose} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all active:scale-95"><X size={24} /></button>
        </div>

        <div ref={transcriptScrollRef} className="flex-1 overflow-y-auto bg-gray-50/30 p-6 md:p-12 space-y-10 scroll-smooth">
          {activeTab === 'live' ? (
            <>
              {transcripts.map((t, i) => (
                <div key={i} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-500`}>
                  <div className={`flex items-end space-x-3 ${t.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                    <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${t.role === 'user' ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-900 text-white shadow-lg'}`}>
                      {t.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className="flex flex-col space-y-4">
                      <div className={`relative max-w-[500px] p-6 rounded-[32px] shadow-sm ${t.role === 'user' ? 'bg-emerald-700 text-white rounded-tr-none shadow-emerald-200/50' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                        <p className="text-sm md:text-[15px] leading-relaxed font-medium">{t.text}</p>
                      </div>
                      
                      {t.property && (
                        <div className="w-full max-w-[400px] rounded-[40px] overflow-hidden bg-white border border-gray-100 shadow-xl hover:shadow-2xl transition-all duration-500 group animate-in zoom-in-95 duration-700">
                          <div className="relative aspect-video cursor-pointer" onClick={() => setZoomedMedia({ url: t.property?.videoUrl || t.property?.image || '', type: t.property?.videoUrl ? 'video' : 'image' })}>
                            {t.property.videoUrl ? <video src={t.property.videoUrl} className="w-full h-full object-cover" autoPlay muted loop /> : <img src={t.property.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={t.property.title} />}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <div className="bg-white/20 backdrop-blur-md p-5 rounded-full border border-white/30 transform scale-90 group-hover:scale-100 transition-transform">
                                {t.property.videoUrl ? <Play size={32} className="text-white fill-white" /> : <ZoomIn size={32} className="text-white" />}
                              </div>
                            </div>
                            <div className="absolute top-4 left-4">
                              <span className="bg-emerald-600 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">Verified Asset</span>
                            </div>
                          </div>
                          <div className="p-7 space-y-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-gray-900 text-base">{t.property.title}</h4>
                                <p className="text-[11px] text-emerald-600 font-bold flex items-center mt-1"><MapPin size={12} className="mr-1.5" /> {t.property.location}</p>
                              </div>
                              <span className="text-emerald-700 font-black text-lg">{t.property.price}</span>
                            </div>
                            <div className="flex items-center space-x-6 text-gray-400 border-t border-gray-50 pt-4">
                              {t.property.beds > 0 && (
                                <>
                                  <div className="flex items-center space-x-2" title={`${t.property.beds} Bedrooms`}><Bed size={16} className="text-gray-300" /> <span className="text-xs font-bold text-gray-600">{t.property.beds}</span></div>
                                  <div className="flex items-center space-x-2" title={`${t.property.baths} Bathrooms`}><Bath size={16} className="text-gray-300" /> <span className="text-xs font-bold text-gray-600">{t.property.baths}</span></div>
                                </>
                              )}
                            </div>
                            <button title="Schedule Visit" className="w-full bg-emerald-900 text-white py-4 rounded-2xl text-[13px] font-bold hover:bg-emerald-800 transition-all flex items-center justify-center space-x-2 shadow-xl shadow-emerald-100 active:scale-95">
                              <Calendar size={18} /> <span>Book Private Viewing</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {t.transferOptions && (
                        <div className="w-full max-w-[420px] bg-white rounded-[40px] border border-emerald-100 shadow-2xl shadow-emerald-900/10 overflow-hidden animate-in zoom-in duration-500">
                          <div className="bg-emerald-950 p-6 text-white relative">
                            <div className="absolute top-0 right-0 p-4 opacity-10"><UserCheck size={80} /></div>
                            <div className="flex items-center space-x-3 mb-2">
                              <ShieldCheck size={20} className="text-emerald-400" />
                              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Secure Handoff</span>
                            </div>
                            <h4 className="text-lg font-serif font-bold">Connect with a Consultant</h4>
                            <p className="text-xs text-emerald-100/60 mt-2 leading-relaxed">{t.transferOptions.message}</p>
                          </div>
                          <div className="p-6 grid grid-cols-1 gap-3">
                            <a 
                              href={t.transferOptions.whatsapp} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-4 bg-emerald-50 hover:bg-emerald-100 rounded-2xl transition-all group active:scale-95"
                            >
                              <div className="flex items-center space-x-3">
                                <div className="p-2 bg-emerald-600 text-white rounded-lg group-hover:rotate-12 transition-transform"><MessageSquare size={18} /></div>
                                <div className="text-left">
                                  <p className="text-sm font-black text-emerald-950">WhatsApp Chat</p>
                                  <p className="text-[10px] text-emerald-600 font-bold">Instant Response</p>
                                </div>
                              </div>
                              <ExternalLink size={16} className="text-emerald-300 group-hover:text-emerald-600" />
                            </a>
                            <a 
                              href={t.transferOptions.phone}
                              className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all group active:scale-95"
                            >
                              <div className="flex items-center space-x-3">
                                <div className="p-2 bg-emerald-900 text-white rounded-lg group-hover:rotate-12 transition-transform"><PhoneCall size={18} /></div>
                                <div className="text-left">
                                  <p className="text-sm font-black text-gray-900">Direct Call</p>
                                  <p className="text-[10px] text-gray-400 font-bold">Speak to Sales</p>
                                </div>
                              </div>
                              <ExternalLink size={16} className="text-gray-300 group-hover:text-gray-400" />
                            </a>
                            <a 
                              href={t.transferOptions.email}
                              className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all group active:scale-95"
                            >
                              <div className="flex items-center space-x-3">
                                <div className="p-2 bg-gray-900 text-white rounded-lg group-hover:rotate-12 transition-transform"><Mail size={18} /></div>
                                <div className="text-left">
                                  <p className="text-sm font-black text-gray-900">Send Email</p>
                                  <p className="text-[10px] text-gray-400 font-bold">Proposal Request</p>
                                </div>
                              </div>
                              <ExternalLink size={16} className="text-gray-300 group-hover:text-gray-400" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start animate-in slide-in-from-left-4 duration-300">
                  <div className="flex items-end space-x-3">
                    <div className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-900 text-white shadow-lg">
                      <Bot size={16} />
                    </div>
                    <div className="bg-white border border-gray-100 p-5 rounded-[28px] rounded-tl-none shadow-sm flex flex-col space-y-2">
                       <div className="flex space-x-1.5">
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-150"></div>
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-300"></div>
                       </div>
                       <span className="text-[10px] text-emerald-600 font-black uppercase tracking-widest animate-pulse">Strategizing Response...</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex flex-col md:flex-row -m-12">
              <div className={`w-full md:w-96 border-r border-gray-100 bg-white overflow-y-auto ${selectedHistory ? 'hidden md:block' : 'block'}`}>
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Past Consultations</h4>
                  <Clock size={16} className="text-gray-300" />
                </div>
                {history.length === 0 ? (
                  <div className="p-20 text-center opacity-20"><Clock size={40} className="mx-auto mb-4" /><p className="font-bold text-sm">No history yet</p></div>
                ) : (
                  history.map(item => (
                    <div key={item.id} onClick={() => setSelectedHistory(item)} className={`p-8 border-b border-gray-50 cursor-pointer relative group transition-all hover:bg-gray-50/80 ${selectedHistory?.id === item.id ? 'bg-emerald-50 border-l-4 border-l-emerald-600' : ''}`}>
                      <p className="font-bold text-[15px] text-gray-900 truncate pr-6 mb-1">{item.leadData?.name || 'Inquiry Reference'}</p>
                      <p className="text-[10px] text-gray-400 mb-3 font-medium">{new Date(item.startTime).toLocaleDateString()}</p>
                      <p className="text-[12px] text-gray-500 line-clamp-2 leading-relaxed italic">"{item.summary}"</p>
                      <button title="Delete Record" onClick={(e) => deleteHistoryItem(e, item.id)} className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all p-2"><Trash2 size={16} /></button>
                    </div>
                  ))
                )}
              </div>
              <div className="flex-1 bg-gray-50/50 p-12 overflow-y-auto">
                {selectedHistory ? (
                  <div className="max-w-2xl mx-auto space-y-10 animate-in slide-in-from-right-8 duration-500">
                    <button title="Back to list" onClick={() => setSelectedHistory(null)} className="md:hidden text-emerald-700 font-bold text-sm mb-6 flex items-center"><ChevronLeft size={20} className="mr-2" /> Back to History</button>
                    
                    <div className="space-y-2">
                      <h4 className="text-3xl font-serif font-bold text-gray-900">{selectedHistory.leadData?.name || 'Inquiry Analysis'}</h4>
                      <p className="text-emerald-600 font-black text-xs uppercase tracking-widest">Client Strategy Profile</p>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm grid grid-cols-2 gap-8">
                      {[
                        { label: 'Interest', val: selectedHistory.leadData?.interest, icon: Sparkles }, 
                        { label: 'Contact', val: selectedHistory.leadData?.contact, icon: UserCheck }, 
                        { label: 'Budget', val: selectedHistory.leadData?.budget, icon: Clock }, 
                        { label: 'Urgency', val: selectedHistory.leadData?.urgency, icon: MapPin }
                      ].map((item, idx) => (
                        <div key={idx} className="space-y-2">
                          <p className="text-[10px] font-black uppercase text-gray-300 flex items-center"><item.icon size={12} className="mr-2 text-emerald-600" /> {item.label}</p>
                          <p className="text-sm font-bold text-gray-800">{item.val || 'Unspecified'}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-emerald-900 text-white p-8 rounded-[40px] shadow-xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform"><Bot size={80} /></div>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400 mb-4">AI Recipient Strategy</p>
                      <p className="text-base italic leading-relaxed relative z-10">"{selectedHistory.leadData?.summary}"</p>
                    </div>

                    <div className="space-y-6 pt-10 border-t border-gray-100">
                      <h5 className="text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">Chat Log</h5>
                      {selectedHistory.transcripts.map((t, idx) => (
                        <div key={idx} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[85%] p-5 rounded-[24px] text-xs leading-relaxed ${t.role === 'user' ? 'bg-emerald-50 text-emerald-900 border border-emerald-100' : 'bg-white border border-gray-50 text-gray-700'}`}>
                            {t.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : <div className="h-full flex flex-col items-center justify-center text-center opacity-20 space-y-6"><div className="p-10 bg-gray-200 rounded-full"><Clock size={64} /></div><p className="text-xl font-serif font-bold">Select an inquiry to review</p></div>}
              </div>
            </div>
          )}
        </div>

        {activeTab === 'live' && (
          <div className="p-8 md:p-12 bg-white border-t border-gray-100 space-y-6 shrink-0 relative">
            <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide px-2">
              {SUGGESTIONS.map((s, idx) => (
                <button title={s.label} key={idx} onClick={() => handleSendMessage(s.label)} className="flex-shrink-0 flex items-center space-x-2.5 bg-emerald-50/50 text-emerald-700 px-6 py-3 rounded-full text-xs font-bold hover:bg-emerald-100 transition-all border border-emerald-100/50 active:scale-95">
                  <s.icon size={14} /> <span>{s.label}</span>
                </button>
              ))}
            </div>

            <div className="max-w-3xl mx-auto w-full group">
              <div className="relative flex items-center bg-gray-50 border-2 border-transparent focus-within:border-emerald-500 rounded-[32px] p-2 transition-all shadow-inner overflow-hidden">
                <textarea 
                  rows={1}
                  value={textInput} 
                  onChange={(e) => setTextInput(e.target.value.slice(0, CHAR_LIMIT))} 
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }} 
                  placeholder="Ask about investment ROI or speak to a human..." 
                  className="flex-1 bg-transparent border-none py-4 px-6 text-[15px] font-medium placeholder:text-gray-400 focus:ring-0 resize-none max-h-32 scrollbar-hide"
                />
                
                <div className={`absolute right-20 top-1/2 -translate-y-1/2 text-[10px] font-black transition-colors ${textInput.length >= CHAR_LIMIT - 50 ? 'text-red-500' : 'text-gray-300'}`}>
                   {textInput.length} / {CHAR_LIMIT}
                </div>

                {textInput.trim() && (
                  <button 
                    title="Send Message"
                    onClick={() => handleSendMessage()} 
                    disabled={isTyping}
                    className="shrink-0 w-14 h-14 flex items-center justify-center bg-emerald-700 text-white rounded-[24px] hover:bg-emerald-800 transition-all shadow-xl shadow-emerald-200 active:scale-90 animate-in zoom-in duration-300 disabled:opacity-50"
                  >
                    {isTyping ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} className="ml-1" />}
                  </button>
                )}
              </div>
              
              <div className="flex justify-between items-center px-4 mt-3">
                 <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Master of Sales Closure & Strategy</p>
                 <p className="text-[10px] text-gray-300 italic">Press Enter to negotiate</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceInterface;
