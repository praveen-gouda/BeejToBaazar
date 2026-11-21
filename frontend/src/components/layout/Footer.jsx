import React from 'react';
import { 
  Sprout, 
  PhoneCall, 
  ShieldCheck, 
  Heart, 
  ExternalLink, 
  Mail, 
  MapPin, 
  ArrowUpRight 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { setActiveTab, t } = useAuth();

  const handleNav = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-28 xl:pb-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Helpline Banner */}
        <div className="bg-gradient-to-r from-agri-900 via-agri-950 to-slate-900 rounded-3xl p-6 md:p-8 border border-agri-800/60 shadow-2xl mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-agri-500/20 text-agri-400 border border-agri-500/30 flex items-center justify-center shrink-0">
              <PhoneCall className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs uppercase font-bold tracking-wider text-agri-400">
                Government of India Free Farmer Helpline
              </p>
              <h3 className="text-xl md:text-2xl font-extrabold text-white font-display tracking-normal">
                Kisan Call Centre: 1800-180-1551
              </h3>
              <p className="text-xs text-slate-400">
                Toll-free agricultural support available 6:00 AM to 10:00 PM in 22 regional Indian languages.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <a
              href="tel:18001801551"
              className="w-full md:w-auto px-6 py-3.5 rounded-2xl bg-agri-500 hover:bg-agri-400 text-slate-950 font-bold text-sm text-center transition shadow-glow"
            >
              Call Helpline Now
            </a>
          </div>
        </div>

        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-agri-600 flex items-center justify-center text-white shadow-glow">
                <Sprout className="w-6 h-6" />
              </div>
              <span className="text-2xl font-extrabold text-white tracking-normal font-display">
                Beej<span className="text-agri-500">To</span>Baazar
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Empowering Indian farmers from sowing to selling. Instant AI crop disease identification, real-time APMC Mandi rates, direct marketplace trade, and verified agro-inputs.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Certified Agri-Tech Platform for Indian Agriculture</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider font-display">
              Platform Features
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button onClick={() => handleNav('scanner')} className="hover:text-emerald-300 transition flex items-center gap-1">
                  <span>AI Disease Scanner</span>
                  <span className="text-[10px] bg-agri-500/20 text-agri-400 px-1.5 py-0.2 rounded font-semibold">Free</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('mandi')} className="hover:text-emerald-300 transition">
                  Live Mandi Rates Tracker
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('marketplace')} className="hover:text-emerald-300 transition">
                  Farmer Marketplace (Sell Crop)
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('weather')} className="hover:text-emerald-300 transition">
                  Agro-Weather Advisory
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('land-soil')} className="hover:text-emerald-300 transition flex items-center gap-1.5">
                  <span>Smart Land & Soil Intelligence</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-300 transition">
                  Certified Agri Store
                </button>
              </li>
            </ul>
          </div>

          {/* Agronomy Resources */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider font-display">
              Farmer Resources
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button onClick={() => handleNav('knowledge')} className="hover:text-emerald-300 transition">
                  Crop Cultivation Guides
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('knowledge')} className="hover:text-emerald-300 transition">
                  PM-KISAN & PMFBY Schemes
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('videos')} className="hover:text-emerald-300 transition">
                  Vernacular Video Masterclasses
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('knowledge')} className="hover:text-emerald-300 transition">
                  Organic Jeevamrutha Guide
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('profile')} className="hover:text-emerald-300 transition">
                  My Farm Profile & Logs
                </button>
              </li>
            </ul>
          </div>

          {/* Government Direct Portals */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider font-display">
              Official Portals
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <a href="https://enam.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300 transition flex items-center gap-1">
                  <span>National e-NAM Portal</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a href="https://pmkisan.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300 transition flex items-center gap-1">
                  <span>PM-KISAN Portal</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a href="https://pmfby.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300 transition flex items-center gap-1">
                  <span>Crop Insurance (PMFBY)</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a href="https://soilhealth.dac.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300 transition flex items-center gap-1">
                  <span>Soil Health Card Scheme</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 BeejToBaazar Technologies. All rights reserved. Dedicated to India's Annadatas (Farmers).</p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button 
              onClick={() => handleNav('privacy-policy')} 
              className="hover:text-agri-400 text-slate-400 font-medium transition cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-slate-700">•</span>
            <button 
              onClick={() => handleNav('terms-of-service')} 
              className="hover:text-agri-400 text-slate-400 font-medium transition cursor-pointer"
            >
              Terms of Service
            </button>
            <span className="text-slate-700">•</span>
            <button 
              onClick={() => handleNav('ai-safety-policy')} 
              className="hover:text-agri-400 text-slate-400 font-medium transition cursor-pointer"
            >
              AI Safety Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
