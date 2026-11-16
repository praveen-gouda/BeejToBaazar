import React, { useState } from 'react';
import { 
  Waves, 
  Mountain, 
  MapPin, 
  Layers, 
  Compass, 
  AlertTriangle, 
  Droplets, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  FileText, 
  Clock, 
  ShieldCheck, 
  Info, 
  HelpCircle, 
  Bell, 
  Cpu, 
  Share2, 
  Eye, 
  EyeOff, 
  Grid,
  Activity,
  ChevronRight,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DrainagePage({ embedded = false }) {
  const { showToast } = useAuth();

  // Interactive Demonstration Layer Toggles
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showFlowVectors, setShowFlowVectors] = useState(true);
  const [showWaterlogging, setShowWaterlogging] = useState(true);
  const [showDrainagePath, setShowDrainagePath] = useState(true);

  // Beta Notification Form State
  const [farmerName, setFarmerName] = useState('');
  const [farmerMobile, setFarmerMobile] = useState('');
  const [district, setDistrict] = useState('');
  const [acres, setAcres] = useState('');
  const [registered, setRegistered] = useState(false);

  const handleRegisterBeta = (e) => {
    e.preventDefault();
    if (!farmerName || !farmerMobile) {
      showToast('Please enter your name and mobile number.', 'warning');
      return;
    }
    setRegistered(true);
    showToast('Thank you! You have been registered for Smart Field Drainage AI pilot updates.', 'success');
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={embedded ? "space-y-12" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16"}>
      {/* 1. HERO SECTION */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-agri-50/50 to-slate-50 border border-agri-200/80 p-6 sm:p-10 lg:p-14 shadow-soft">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-agri-200/40 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 rounded-full bg-sky-200/40 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold tracking-wide">
            <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span>Future Technology Roadmap • Coming Soon</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 font-display tracking-tight leading-tight">
            Smart Field Drainage <span className="text-agri-600">AI</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            Understand your farmland’s elevation, identify potential waterlogging areas, and plan smarter drainage with AI-powered terrain intelligence.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => scrollToSection('demo')}
              className="px-6 py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs sm:text-sm transition shadow-glow flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              <span>Explore Future Technology</span>
            </button>

            <button
              onClick={() => scrollToSection('how-it-works')}
              className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm border border-slate-200 transition shadow-xs flex items-center gap-2"
            >
              <Activity className="w-4 h-4 text-agri-600" />
              <span>How It Works</span>
            </button>
          </div>

          {/* Quick Disclaimer Pill */}
          <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Under research & development for high-resolution LiDAR and DEM agricultural integration.</span>
          </div>
        </div>
      </div>

      {/* 2. VISUAL DEMONSTRATION SECTION */}
      <section id="demo" className="space-y-6 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-bold uppercase tracking-wider mb-2">
              <Layers className="w-3.5 h-3.5 text-sky-600" />
              <span>Hydrological Terrain Simulation</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 font-display">
              Farmland Elevation & Flow Demonstration
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Preview how DEM elevation contours, water accumulation zones, and drainage routes will be visualized once elevation datasets are connected.
            </p>
          </div>

          {/* Interactive Layer Toggles */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80 text-xs font-semibold text-slate-700">
            <button
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                showHeatmap ? 'bg-white shadow-xs text-agri-700 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Mountain className="w-3.5 h-3.5" />
              <span>Elevation Heatmap</span>
            </button>
            <button
              onClick={() => setShowFlowVectors(!showFlowVectors)}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                showFlowVectors ? 'bg-white shadow-xs text-sky-700 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Waves className="w-3.5 h-3.5" />
              <span>Flow Vectors</span>
            </button>
            <button
              onClick={() => setShowWaterlogging(!showWaterlogging)}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                showWaterlogging ? 'bg-white shadow-xs text-amber-700 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Waterlogging Zones</span>
            </button>
            <button
              onClick={() => setShowDrainagePath(!showDrainagePath)}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                showDrainagePath ? 'bg-white shadow-xs text-emerald-700 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Drainage Ditch</span>
            </button>
          </div>
        </div>

        {/* Mandatory Transparency Disclaimer Banner */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <p className="font-bold">Illustrative Preview — Not Live Farm Analysis</p>
            <p className="text-amber-800 leading-relaxed">
              This interactive demonstration is an educational model showing how agricultural terrain intelligence will function. Real farm elevation analysis requires ground-validated DEM or sub-meter LiDAR datasets, which cannot be measured from standard 2D satellite photos alone.
            </p>
          </div>
        </div>

        {/* Main Simulation Viewport Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
          <div className="relative w-full h-80 sm:h-96 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
            {/* SVG Terrain Map Simulation */}
            <svg className="w-full h-full" viewBox="0 0 800 450" preserveAspectRatio="none">
              <defs>
                {/* Elevation Heatmap Gradient */}
                <linearGradient id="elevGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#15803d" stopOpacity="0.85" />   {/* High Ground (Green, 624m) */}
                  <stop offset="40%" stopColor="#ca8a04" stopOpacity="0.8" />   {/* Mid Slope (Yellow, 618m) */}
                  <stop offset="75%" stopColor="#d97706" stopOpacity="0.8" />   {/* Low Slope (Amber, 614m) */}
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.9" />  {/* Basin Depression (Blue, 611m) */}
                </linearGradient>

                {/* Subtle Grid Pattern */}
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                </pattern>
              </defs>

              {/* Background Grid */}
              <rect width="100%" height="100%" fill="#090d16" />
              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Farmland Boundary Polygon (10 Acre Sample Plot) */}
              <polygon
                points="100,60 720,80 680,390 140,370"
                fill={showHeatmap ? 'url(#elevGradient)' : 'rgba(22, 163, 74, 0.15)'}
                stroke="#22c55e"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />

              {/* Contour Elevation Isolines */}
              {showHeatmap && (
                <g stroke="rgba(255,255,255,0.25)" strokeWidth="1" fill="none">
                  <path d="M 120,110 Q 300,100 700,130" />
                  <path d="M 115,160 Q 330,170 695,190" />
                  <path d="M 125,220 Q 360,240 685,250" />
                  <path d="M 130,280 Q 390,300 682,310" />
                  <path d="M 135,330 Q 420,350 680,360" />
                </g>
              )}

              {/* Waterlogging Hotspot Depressions */}
              {showWaterlogging && (
                <g>
                  {/* Primary Waterlogged Sinkhole Basin */}
                  <ellipse cx="560" cy="320" rx="95" ry="45" fill="rgba(14, 165, 233, 0.45)" stroke="#38bdf8" strokeWidth="2" />
                  <ellipse cx="560" cy="320" rx="45" ry="20" fill="rgba(2, 132, 199, 0.6)" stroke="#0284c7" strokeWidth="1.5" />
                  <text x="560" y="325" fill="#f0f9ff" fontSize="11" fontWeight="bold" textAnchor="middle">
                    ⚠ High Waterlogging Risk (1.4 Acres)
                  </text>

                  {/* Secondary Low Depression */}
                  <ellipse cx="260" cy="270" rx="55" ry="28" fill="rgba(234, 179, 8, 0.35)" stroke="#facc15" strokeWidth="1.5" />
                  <text x="260" y="274" fill="#fef08a" fontSize="9" fontWeight="bold" textAnchor="middle">
                    Moderate Risk
                  </text>
                </g>
              )}

              {/* Surface Water Flow Vectors (D8 Hydrological Runoff Simulation) */}
              {showFlowVectors && (
                <g stroke="#38bdf8" strokeWidth="1.8" fill="none">
                  {/* Arrow paths from high North-East to low South-West */}
                  <path d="M 640,110 L 580,180 L 560,260" strokeDasharray="5 3" />
                  <polygon points="560,265 556,255 564,255" fill="#38bdf8" />

                  <path d="M 450,90 L 420,170 L 440,240 L 510,295" strokeDasharray="5 3" />
                  <polygon points="515,299 507,294 513,288" fill="#38bdf8" />

                  <path d="M 280,80 L 270,160 L 260,230" strokeDasharray="5 3" />
                  <polygon points="260,235 256,225 264,225" fill="#38bdf8" />

                  <path d="M 180,110 L 210,190 L 240,245" strokeDasharray="5 3" />
                  <polygon points="244,249 236,244 242,238" fill="#38bdf8" />
                </g>
              )}

              {/* Recommended Surface Drainage Route */}
              {showDrainagePath && (
                <g>
                  {/* Proposed Ditch Channel */}
                  <path
                    d="M 560,320 Q 610,350 675,370"
                    stroke="#22c55e"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="8 4"
                    fill="none"
                  />
                  <polygon points="680,372 668,367 673,361" fill="#22c55e" />
                  <rect x="580" y="375" width="160" height="24" rx="6" fill="#14532d" opacity="0.9" />
                  <text x="660" y="391" fill="#86efac" fontSize="10" fontWeight="bold" textAnchor="middle">
                    ✓ Recommended Drainage Channel (0.8% Slope)
                  </text>
                </g>
              )}

              {/* High & Low Ground Markers */}
              <g>
                {/* High Elevation Marker (Ridge) */}
                <circle cx="650" cy="95" r="5" fill="#22c55e" />
                <rect x="585" y="60" width="130" height="22" rx="6" fill="rgba(15,23,42,0.85)" stroke="#22c55e" strokeWidth="1" />
                <text x="650" y="75" fill="#4ade80" fontSize="10" fontWeight="bold" textAnchor="middle">
                  ▲ High Ridge: 624.2 m
                </text>

                {/* Low Elevation Marker (Basin) */}
                <circle cx="560" cy="320" r="5" fill="#0284c7" />
                <rect x="495" y="240" width="130" height="22" rx="6" fill="rgba(15,23,42,0.85)" stroke="#38bdf8" strokeWidth="1" />
                <text x="560" y="255" fill="#7dd3fc" fontSize="10" fontWeight="bold" textAnchor="middle">
                  ▼ Low Basin: 611.8 m
                </text>
              </g>

              {/* Scale & Plot Legend Inset */}
              <rect x="115" y="75" width="130" height="65" rx="8" fill="rgba(15,23,42,0.85)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              <text x="125" y="93" fill="#cbd5e1" fontSize="9" fontWeight="bold">Sample Plot: Survey #42</text>
              <text x="125" y="108" fill="#94a3b8" fontSize="8.5">Area: 10.0 Acres</text>
              <text x="125" y="122" fill="#94a3b8" fontSize="8.5">Avg Slope: 1.8% (South-West)</text>
              <text x="125" y="133" fill="#38bdf8" fontSize="8">Hydrology: Monsoon Pooling</text>
            </svg>
          </div>

          {/* Demonstration Analytics Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] text-slate-500 font-semibold block">Total Elevation Drop</span>
              <span className="text-xl font-black text-slate-950 font-display">12.4 Meters</span>
              <span className="text-[10px] text-emerald-700 font-medium block mt-0.5">Natural 1.8% gravity gradient</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] text-slate-500 font-semibold block">Waterlogging Area</span>
              <span className="text-xl font-black text-amber-600 font-display">1.40 Acres</span>
              <span className="text-[10px] text-amber-700 font-medium block mt-0.5">High monsoon stagnation risk</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] text-slate-500 font-semibold block">Proposed Ditch Route</span>
              <span className="text-xl font-black text-agri-700 font-display">145 Meters</span>
              <span className="text-[10px] text-agri-800 font-medium block mt-0.5">Discharge to field boundary channel</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] text-slate-500 font-semibold block">Estimated Earthwork</span>
              <span className="text-xl font-black text-slate-950 font-display">~340 m³</span>
              <span className="text-[10px] text-slate-600 font-medium block mt-0.5">Cut & Fill balancing estimate</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FUTURE FEATURES GRID (6 CARDS) */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100 text-agri-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-agri-600" />
            <span>Planned Capabilities</span>
          </div>
          <h2 className="text-3xl font-black text-slate-950 font-display">
            Six Core Drainage AI Technologies
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            A comprehensive suite of hydrological and geospatial algorithms designed to solve farm waterlogging, save standing crops, and preserve precious topsoil.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card A: Smart Farm Mapping */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-950 font-display">A. Smart Farm Mapping</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Seamless digital parcel demarcation to define precise agricultural boundaries before executing hydrological modeling.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Select any farm location in India via village survey or GPS</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Draw or upload farm boundary polygons (KML / GeoJSON)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Overlay high-resolution multi-spectral satellite imagery</span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
              Geospatial Vector Boundary Layer
            </div>
          </div>

          {/* Card B: LiDAR & Elevation Analysis */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-agri-50 text-agri-600 border border-agri-100 flex items-center justify-center">
                <Mountain className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-950 font-display">B. LiDAR & Elevation Analysis</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deep topographical mapping using high-density drone LiDAR and authoritative Digital Elevation Models (DEM).
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-agri-600 shrink-0" />
                  <span>Analyze ground elevation using available LiDAR or DEM data</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-agri-600 shrink-0" />
                  <span>Calculate slope gradients and classify high vs low zones</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-agri-600 shrink-0" />
                  <span>Generate high-precision sub-meter elevation contour maps</span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
              CartoDEM / ALOS / Sub-meter Drone Ingestion
            </div>
          </div>

          {/* Card C: Waterlogging Detection */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-950 font-display">C. Waterlogging Detection</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Early-warning identification of natural depressions where standing water causes root asphyxiation and seedling rot.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Identify potential low-lying depression areas and sinks</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Estimate potential water accumulation zones during heavy rain</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Highlight vulnerable crop zones that require physical inspection</span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
              Topographic Wetness Index (TWI)
            </div>
          </div>

          {/* Card D: Water Flow Analysis */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
                <Waves className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-950 font-display">D. Water Flow Analysis</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Compute gravity-driven runoff pathways to reveal where rainfall naturally travels across your field.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Estimate surface-water flow direction using D8/D-Inf algorithms</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Compute and visualize flow accumulation networks across rows</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Identify soil erosion risk gullies and drainage bottlenecks</span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
              Hydrological Runoff Modeling Engine
            </div>
          </div>

          {/* Card E: Smart Drainage Planning */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-950 font-display">E. Smart Drainage Planning</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Intelligent routing for open perimeter ditches, grassed waterways, and sub-surface perforated tile drains.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Suggest optimal surface ditch routes with gentle non-erosive slopes</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Provide preliminary drainage channel sizing and gradient recommendations</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Support future precision land grading & laser leveling analysis</span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
              Automated Route Optimization
            </div>
          </div>

          {/* Card F: Cut & Fill Estimation */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center">
                <Grid className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-950 font-display">F. Cut & Fill Estimation</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Volumetric earthwork calculations to minimize machinery hours and preserve fertile topsoil during leveling.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>Estimate earthwork requirements when suitable elevation data is available</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>Display approximate cut and fill volumes (m³) to balance soil movement</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>Calculate tractor/scraper fuel and cost savings for land preparation</span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
              3D Surface Volume Differential Engine
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WILL WORK (5-STEP PROCESS) */}
      <section id="how-it-works" className="space-y-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5 text-agri-600" />
            <span>Workflow Architecture</span>
          </div>
          <h2 className="text-3xl font-black text-slate-950 font-display">
            How It Will Work in 5 Steps
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            A simple, farmer-friendly process to transform complex raw elevation coordinates into practical drainage action plans.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            {
              step: '01',
              title: 'Select Farmland',
              desc: 'Pinpoint your parcel location using village survey number, pin code, or live GPS coordinate search.'
            },
            {
              step: '02',
              title: 'Draw Boundary',
              desc: 'Outline your field perimeter with an intuitive polygon drawing tool or upload your KML boundary file.'
            },
            {
              step: '03',
              title: 'Obtain Elevation Data',
              desc: 'Retrieve validated Digital Elevation Models (DEM) or upload sub-meter drone LiDAR survey points.'
            },
            {
              step: '04',
              title: 'Analyze Water Flow',
              desc: 'Automated algorithms compute flow direction, accumulation corridors, and potential waterlogging sinks.'
            },
            {
              step: '05',
              title: 'Generate Report',
              desc: 'Receive a downloadable assessment report with slope maps, drainage ditch paths, and cut-and-fill estimates.'
            }
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:border-agri-300 transition space-y-3 relative group"
            >
              <div className="w-10 h-10 rounded-2xl bg-agri-50 text-agri-700 font-black font-display text-sm flex items-center justify-center border border-agri-200">
                {item.step}
              </div>
              <h3 className="text-sm font-bold text-slate-950 font-display">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. TECHNOLOGY PLANNED */}
      <section className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-800 space-y-8">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-sky-400 text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5 text-sky-400" />
            <span>Planned Engineering Stack</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display">
            Underlying Technologies Planned for Development
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Building reliable agricultural terrain modeling requires genuine scientific geospatial algorithms, not superficial web mockups. Here is the architecture we are designing:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'LiDAR Elevation Datasets',
              desc: 'Airborne and drone-mounted light detection for sub-decimeter topographical accuracy through crop canopies.'
            },
            {
              title: 'Digital Elevation Models (DEM)',
              desc: 'Integration with CartoDEM, Copernicus DEM, ALOS AW3D30, and SRTM for baseline topographical data.'
            },
            {
              title: 'Satellite Imagery',
              desc: 'Multi-spectral satellite tiles for crop vegetative health, soil moisture correlation, and field demarcation.'
            },
            {
              title: 'GIS Mapping Framework',
              desc: 'High-performance geospatial vector rendering with MapLibre, Leaflet, and spatial GeoJSON layers.'
            },
            {
              title: 'Python Terrain Processing',
              desc: 'Fast array calculations, grid resampling, and spatial interpolation powered by NumPy and SciPy.'
            },
            {
              title: 'GDAL and Rasterio',
              desc: 'Industry-standard C/Python libraries for raster projection, elevation slicing, and contour generation.'
            },
            {
              title: 'Hydrological Algorithms',
              desc: 'Deterministic 8-direction (D8), Topographic Wetness Index (TWI), and watershed depression filling algorithms.'
            },
            {
              title: 'AI Agronomic Models',
              desc: 'Machine learning calibrated on crop root depth, soil infiltration rates, and regional monsoon rain patterns.'
            }
          ].map((tech, i) => (
            <div key={i} className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2 hover:bg-white/10 transition">
              <h4 className="text-xs font-bold text-agri-400 font-display flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-agri-400 shrink-0" />
                <span>{tech.title}</span>
              </h4>
              <p className="text-[11px] text-slate-300 leading-relaxed font-normal">{tech.desc}</p>
            </div>
          ))}
        </div>

        <div className="pt-2 text-[11px] text-slate-400 flex items-center gap-2">
          <Info className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Note: These technologies are part of our engineering development roadmap and are not claimed to be fully active today.</span>
        </div>
      </section>

      {/* 6. COMING SOON & EARLY ACCESS NOTIFICATION */}
      <section className="bg-gradient-to-r from-agri-900 via-agri-950 to-slate-950 text-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-agri-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 -mr-20 -mb-20 w-80 h-80 rounded-full bg-agri-500/10 blur-3xl pointer-events-none" />

        <div className="max-w-2xl space-y-6 relative z-10">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-agri-400 bg-agri-500/20 px-3 py-1 rounded-full border border-agri-500/30">
              Early Access Program
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black font-display text-white">
              Smart Field Drainage AI is currently under development.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Helping farmers make smarter land and water-management decisions. Join the priority waitlist to test early beta features when field trials begin in your district.
            </p>
          </div>

          {registered ? (
            <div className="p-6 rounded-2xl bg-agri-500/20 border border-agri-500/40 text-agri-200 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-agri-400 shrink-0" />
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-white text-sm">You are on the Priority Waitlist!</p>
                <p className="text-agri-200">
                  We will contact you via WhatsApp or SMS once Smart Field Drainage AI is ready for testing in {district || 'your district'}.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegisterBeta} className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  placeholder="Farmer Name (e.g. Ramesh Patil)"
                  className="px-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-agri-500"
                />
                <input
                  type="tel"
                  required
                  value={farmerMobile}
                  onChange={(e) => setFarmerMobile(e.target.value)}
                  placeholder="Mobile Number (e.g. 9876543210)"
                  className="px-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-agri-500"
                />
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="District (e.g. Belagavi, Davanagere)"
                  className="px-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-agri-500"
                />
                <input
                  type="text"
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  placeholder="Farm Size (e.g. 5 Acres)"
                  className="px-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-agri-500"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-agri-500 hover:bg-agri-400 text-slate-950 font-bold text-xs sm:text-sm transition shadow-glow flex items-center justify-center gap-2"
              >
                <Bell className="w-4 h-4" />
                <span>Notify Me When Available</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

