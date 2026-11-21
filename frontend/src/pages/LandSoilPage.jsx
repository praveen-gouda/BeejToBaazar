import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Sprout, 
  Waves, 
  Activity, 
  MapPin, 
  Compass, 
  Clock,
  Sparkles 
} from 'lucide-react';
import SoilHealthPage from './SoilHealthPage';
import DrainagePage from './DrainagePage';
import { useAuth } from '../context/AuthContext';

export default function LandSoilPage({ defaultSubTab = 'soil' }) {
  const { activeTab, setActiveTab } = useAuth();
  const [currentSubTab, setCurrentSubTab] = useState(() => {
    if (['drainage', 'smart-drainage'].includes(activeTab)) return 'drainage';
    return defaultSubTab || 'soil';
  });

  useEffect(() => {
    if (['drainage', 'smart-drainage'].includes(activeTab)) {
      setCurrentSubTab('drainage');
    } else if (['soil', 'soil-health'].includes(activeTab)) {
      setCurrentSubTab('soil');
    }
  }, [activeTab]);

  const handleSubTabChange = (tab) => {
    setCurrentSubTab(tab);
    if (tab === 'soil') {
      if (activeTab !== 'land-soil' && activeTab !== 'soil') {
        window.history.pushState({ tab: 'land-soil' }, '', '/land-soil');
      }
    } else if (tab === 'drainage') {
      if (activeTab !== 'smart-drainage' && activeTab !== 'drainage') {
        window.history.pushState({ tab: 'smart-drainage' }, '', '/smart-drainage');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* 1. UNIFIED PAGE HEADER */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100 text-agri-900 border border-agri-200 text-xs font-bold uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5 text-agri-600" />
                <span>Agricultural Land Intelligence</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 font-display tracking-normal leading-tight">
                Smart Land & Soil Intelligence
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
                Understand your soil, analyze farmland elevation, and plan smarter water management.
              </p>
            </div>

            {/* TAB SELECTOR */}
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200 self-start lg:self-center shrink-0">
              <button
                onClick={() => handleSubTabChange('soil')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
                  currentSubTab === 'soil'
                    ? 'bg-white text-agri-800 shadow-sm border border-slate-200/80 ring-1 ring-black/5'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
                }`}
              >
                <Sprout className={`w-4 h-4 ${currentSubTab === 'soil' ? 'text-agri-600' : 'text-slate-400'}`} />
                <span>Soil Health</span>
              </button>

              <button
                onClick={() => handleSubTabChange('drainage')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
                  currentSubTab === 'drainage'
                    ? 'bg-white text-agri-800 shadow-sm border border-slate-200/80 ring-1 ring-black/5'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
                }`}
              >
                <Waves className={`w-4 h-4 ${currentSubTab === 'drainage' ? 'text-agri-600' : 'text-slate-400'}`} />
                <span>Smart Field Drainage AI</span>
                <span className="text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200/80">
                  Coming Soon
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SECTION CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {currentSubTab === 'soil' ? (
          <SoilHealthPage embedded={true} />
        ) : (
          <DrainagePage embedded={true} />
        )}
      </div>
    </div>
  );
}

