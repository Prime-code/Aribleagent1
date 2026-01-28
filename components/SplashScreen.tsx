
import React from 'react';
import { Building2, Sparkles } from 'lucide-react';
import { COMPANY_NAME, TAGLINE } from '../constants';

interface SplashScreenProps {
  onStart: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 bg-[#06140e] flex flex-col items-center justify-center text-white z-50 overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-900/20 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>

      <div className="relative mb-10">
        <div className="absolute -inset-8 bg-emerald-500/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="relative bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 rounded-[40px] shadow-[0_20px_50px_rgba(5,150,105,0.4)] border border-emerald-400/30">
          <Building2 size={72} className="text-white" />
        </div>
      </div>
      
      <div className="text-center px-6 max-w-lg space-y-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight bg-gradient-to-b from-white to-emerald-200 bg-clip-text text-transparent">
          ARIBLE
        </h1>
        <p className="text-[10px] uppercase tracking-[0.5em] text-emerald-500 font-black mb-4">
          Properties & Investment
        </p>
        <p className="text-emerald-100/60 text-lg font-medium">
          {TAGLINE}
        </p>
      </div>

      <button
        onClick={onStart}
        className="mt-16 group relative flex items-center space-x-3 bg-white text-emerald-950 px-10 py-5 rounded-full font-black text-lg hover:bg-emerald-50 transition-all active:scale-95 overflow-hidden shadow-[0_15px_35px_rgba(255,255,255,0.2)]"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-100/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
        <Sparkles size={20} className="text-emerald-600" />
        <span>Experience Arible AI</span>
      </button>

      <div className="absolute bottom-12 text-emerald-500/30 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse-slow">
        Enugu's Premier Smart Assistant
      </div>
    </div>
  );
};

export default SplashScreen;
