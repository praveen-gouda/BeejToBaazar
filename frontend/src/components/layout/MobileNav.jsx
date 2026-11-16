import React from 'react';
import { Home, TrendingUp, ScanSearch, Store, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileNav() {
  const { activeTab, setActiveTab, t } = useAuth();

  const handleTab = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="xl:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-2xl py-1.5 px-3">
      <div className="flex items-center justify-around">
        {/* Home */}
        <button
          onClick={() => handleTab('home')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition ${
            activeTab === 'home' ? 'text-agri-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold">{t('navHome')}</span>
        </button>

        {/* Mandi Rates */}
        <button
          onClick={() => handleTab('mandi')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition ${
            activeTab === 'mandi' ? 'text-agri-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[10px] font-semibold">{t('navMandi')}</span>
        </button>

        {/* Center Floating AI Scan Action Button */}
        <button
          onClick={() => handleTab('scanner')}
          className="relative -top-5 flex flex-col items-center group"
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-glow transition-all duration-300 ${
            activeTab === 'scanner'
              ? 'bg-gradient-to-tr from-agri-700 to-agri-500 text-white scale-105 ring-4 ring-agri-100'
              : 'bg-gradient-to-tr from-agri-600 to-emerald-500 text-white group-hover:scale-105'
          }`}>
            <ScanSearch className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-bold text-agri-700 mt-1">
            AI Doctor
          </span>
        </button>

        {/* Marketplace */}
        <button
          onClick={() => handleTab('marketplace')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition ${
            activeTab === 'marketplace' ? 'text-agri-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Store className="w-5 h-5" />
          <span className="text-[10px] font-semibold">{t('navSell')}</span>
        </button>

        {/* Profile / Farm */}
        <button
          onClick={() => handleTab('profile')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition ${
            activeTab === 'profile' ? 'text-agri-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-semibold">{t('navProfile')}</span>
        </button>
      </div>
    </div>
  );
}
