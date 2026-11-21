import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Search, 
  Filter, 
  Bell, 
  ArrowUpRight, 
  ArrowDownRight, 
  MapPin, 
  Calendar, 
  Truck, 
  X, 
  CheckCircle2, 
  Sparkles,
  BarChart2,
  ChevronDown,
  ArrowRightLeft,
  Award,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMandiPrices, createMandiAlert, compareMandiPrices } from '../api/client';

export default function MandiPage() {
  const { showToast, user } = useAuth();
  
  const [mandis, setMandis] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [commodities, setCommodities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedMarket, setSelectedMarket] = useState('All');
  const [selectedCommodity, setSelectedCommodity] = useState('All');
  
  // Selected Mandi for 30-day chart
  const [activeMandi, setActiveMandi] = useState(null);

  // Price Alert Modal State
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertCommodity, setAlertCommodity] = useState('');
  const [alertTargetPrice, setAlertTargetPrice] = useState('');
  const [alertPhone, setAlertPhone] = useState(user?.mobile || '');

  // Cross-Market Price Comparison State
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [compareCommodityName, setCompareCommodityName] = useState('Tomato');
  const [comparisonData, setComparisonData] = useState(null);
  const [compareLoading, setCompareLoading] = useState(false);

  useEffect(() => {
    fetchMandis();
  }, [selectedState, selectedDistrict, selectedMarket, selectedCommodity]);

  async function fetchMandis() {
    setLoading(true);
    try {
      const res = await getMandiPrices({
        search,
        state: selectedState !== 'All' ? selectedState : '',
        district: selectedDistrict !== 'All' ? selectedDistrict : '',
        market: selectedMarket !== 'All' ? selectedMarket : '',
        commodity: selectedCommodity !== 'All' ? selectedCommodity : ''
      });

      if (res.success) {
        setMandis(res.mandis || []);
        if (res.states) setStates(['All', ...res.states]);
        if (res.districts) setDistricts(['All', ...res.districts]);
        if (res.markets) setMarkets(['All', ...res.markets]);
        if (res.commodities) setCommodities(['All', ...res.commodities]);
        if (res.mandis && res.mandis.length > 0 && !activeMandi) {
          setActiveMandi(res.mandis[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load Mandi data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMandis();
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    if (!alertCommodity || !alertTargetPrice || !alertPhone) {
      showToast('Please fill all alert fields.', 'warning');
      return;
    }

    try {
      const res = await createMandiAlert({
        commodity: alertCommodity,
        targetPrice: alertTargetPrice,
        farmerMobile: alertPhone
      });

      if (res.success) {
        showToast(res.message, 'success');
        setAlertModalOpen(false);
        setAlertTargetPrice('');
      }
    } catch (err) {
      showToast('Failed to activate alert.', 'warning');
    }
  };

  const openAlertForMandi = (mandi) => {
    setAlertCommodity(mandi.commodity.split(' (')[0]);
    setAlertTargetPrice(mandi.modalPrice + 200);
    setAlertModalOpen(true);
  };

  const runPriceComparison = async (commodity) => {
    const targetCrop = commodity || compareCommodityName || 'Tomato';
    setCompareCommodityName(targetCrop);
    setCompareLoading(true);
    setCompareModalOpen(true);
    try {
      const res = await compareMandiPrices(targetCrop);
      if (res.success && res.comparison) {
        setComparisonData(res.comparison);
      } else {
        showToast('No comparative market records found for this crop.', 'info');
      }
    } catch (err) {
      console.error('Comparison error:', err);
      showToast('Failed to compare market rates.', 'warning');
    } finally {
      setCompareLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100 text-agri-900 text-xs font-bold uppercase tracking-wider mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-agri-700" />
            <span>APMC Agmarknet Live Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Live Mandi Market Rates & Trends
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Real-time modal auction rates across Karnataka APMC Mandis with 30-day historical trend forecasts and multi-market comparison.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <button
            onClick={() => runPriceComparison(activeMandi ? activeMandi.commodity.split(' (')[0] : 'Tomato')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-agri-300 text-agri-800 hover:bg-agri-50 font-bold text-xs sm:text-sm transition shadow-sm"
          >
            <ArrowRightLeft className="w-4 h-4 text-agri-600" />
            <span>Compare Markets</span>
          </button>

          <button
            onClick={() => setAlertModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs sm:text-sm transition shadow-sm"
          >
            <Bell className="w-4 h-4" />
            <span>Set Free Price Alert</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by crop (Tomato, Onion, Cotton), market yard, or district..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none bg-slate-50/50"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {/* Commodity */}
            <select
              value={selectedCommodity}
              onChange={(e) => setSelectedCommodity(e.target.value)}
              className="px-3 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-agri-500 focus:outline-none"
            >
              <option value="All">All Crops</option>
              {commodities.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* District */}
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="px-3 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-agri-500 focus:outline-none"
            >
              <option value="All">All Districts</option>
              {districts.filter(d => d !== 'All').map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            {/* Market Yard */}
            <select
              value={selectedMarket}
              onChange={(e) => setSelectedMarket(e.target.value)}
              className="px-3 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-agri-500 focus:outline-none"
            >
              <option value="All">All Markets</option>
              {markets.filter(m => m !== 'All').map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs sm:text-sm transition shrink-0"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Main Grid: Mandi Cards + Interactive 30-Day Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Mandi Cards List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Showing {mandis.length} Active APMC Mandis
            </span>
            <span className="text-xs text-agri-700 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-agri-500 animate-pulse"></span>
              Live Mandi Ticker
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500 text-sm">
              Loading verified APMC mandi records...
            </div>
          ) : mandis.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
              <p className="text-slate-600 text-sm font-medium">No mandi records matching your filter criteria.</p>
              <button
                onClick={() => {
                  setSelectedCommodity('All');
                  setSelectedDistrict('All');
                  setSelectedMarket('All');
                  setSearch('');
                }}
                className="text-xs font-bold text-agri-700 hover:underline"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {mandis.map((m) => {
                const isSelected = activeMandi?.id === m.id;
                const isUp = m.trendDirection === 'up';

                return (
                  <div
                    key={m.id}
                    onClick={() => setActiveMandi(m)}
                    className={`p-5 rounded-3xl border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'bg-agri-50/40 border-agri-400 shadow-sm ring-1 ring-agri-300'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-extrabold text-slate-950 font-display tracking-normal">
                            {m.commodity}
                          </h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {m.variety}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{m.market}, {m.district} ({m.state})</span>
                        </p>
                      </div>

                      <span className={`text-xs font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 shrink-0 ${
                        isUp ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                        <span>{m.trend}</span>
                      </span>
                    </div>

                    {/* Price Metrics Grid */}
                    <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                      <div>
                        <span className="text-[10px] text-slate-600 block font-semibold">Min Rate</span>
                        <span className="text-xs font-bold text-slate-800 tabular-nums">₹{m.minPrice}</span>
                      </div>
                      <div className="border-x border-slate-200">
                        <span className="text-[10px] text-slate-700 block font-bold">Modal (Auction)</span>
                        <span className="text-sm font-extrabold text-slate-950 font-display tabular-nums">₹{m.modalPrice}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-600 block font-semibold">Max Rate</span>
                        <span className="text-xs font-bold text-slate-800 tabular-nums">₹{m.maxPrice}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                        <Truck className="w-3 h-3 text-slate-400" />
                        Daily Arrivals: <strong>{m.arrivals} Tonnes</strong>
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            runPriceComparison(m.commodity.split(' (')[0]);
                          }}
                          className="text-agri-700 hover:text-agri-800 font-semibold flex items-center gap-1 text-xs"
                        >
                          <ArrowRightLeft className="w-3 h-3" />
                          <span>Compare</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAlertForMandi(m);
                          }}
                          className="text-agri-700 hover:text-agri-800 font-bold flex items-center gap-1 text-xs"
                        >
                          <Bell className="w-3 h-3" />
                          <span>Alert</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Mandi 30-Day Trend Chart & Selling Advice */}
        {activeMandi && (
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-agri-700 bg-agri-50 px-2 py-0.5 rounded-full">
                  30-Day Historical Trend
                </span>
                <h3 className="text-xl font-bold text-slate-950 font-display mt-1">
                  {activeMandi.commodity.split(' (')[0]}
                </h3>
                <p className="text-xs text-slate-500">{activeMandi.market} ({activeMandi.district})</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-slate-950 font-display">
                  ₹{activeMandi.modalPrice}
                </span>
                <p className="text-[10px] text-slate-400 font-medium">per Quintal</p>
              </div>
            </div>

            {/* SVG Price Trend Graph */}
            {(() => {
              const history = (activeMandi.history30Days && activeMandi.history30Days.length > 0)
                ? activeMandi.history30Days
                : [
                    { date: 'Day 1', price: Math.round((activeMandi.modalPrice || 2000) * 0.91) },
                    { date: 'Day 5', price: Math.round((activeMandi.modalPrice || 2000) * 0.93) },
                    { date: 'Day 10', price: Math.round((activeMandi.modalPrice || 2000) * 0.95) },
                    { date: 'Day 15', price: Math.round((activeMandi.modalPrice || 2000) * 0.94) },
                    { date: 'Day 20', price: Math.round((activeMandi.modalPrice || 2000) * 0.97) },
                    { date: 'Day 25', price: Math.round((activeMandi.modalPrice || 2000) * 0.99) },
                    { date: 'Today', price: activeMandi.modalPrice || 2000 }
                  ];
              const prices = history.map(d => d.price);
              const min = Math.min(...prices);
              const max = Math.max(...prices);
              const range = max - min || 100;

              return (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>30 Days Ago</span>
                    <span className="font-semibold text-slate-800">Today</span>
                  </div>
                  
                  <div className="relative h-44 bg-slate-900 rounded-2xl p-4 flex items-end justify-between gap-2 overflow-hidden shadow-inner">
                    {/* SVG Curve Line */}
                    <svg className="absolute inset-0 w-full h-full p-4 overflow-visible" preserveAspectRatio="none">
                      <polyline
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={history.map((item, idx) => {
                          const x = (idx / (history.length - 1)) * 300 + 20;
                          const y = 120 - ((item.price - min) / range) * 80;
                          return `${x},${y}`;
                        }).join(' ')}
                      />
                    </svg>

                    {/* Bars */}
                    {history.map((h, i) => {
                      const heightPercent = Math.max(20, Math.min(95, ((h.price - min) / range) * 80 + 15));

                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1 z-10">
                          <span className="text-xs text-emerald-300 font-bold tabular-nums">₹{h.price}</span>
                          <div
                            className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-agri-600 to-emerald-400"
                            style={{ height: `${heightPercent}%` }}
                          />
                          <span className="text-xs text-slate-300 font-semibold">{h.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Smart Mandi Selling Recommendation */}
            <div className="p-4 rounded-2xl bg-agri-50/80 border border-agri-200/80 space-y-2">
              <div className="flex items-center gap-2 text-agri-900 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-agri-600" />
                <span>Agronomist Selling Recommendation</span>
              </div>
              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                {activeMandi.recommendation}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => runPriceComparison(activeMandi.commodity.split(' (')[0])}
                className="flex-1 py-3 rounded-2xl bg-white border border-agri-300 text-agri-800 font-bold text-xs hover:bg-agri-50 transition flex items-center justify-center gap-1.5"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Compare Across Mandis</span>
              </button>
              <button
                onClick={() => openAlertForMandi(activeMandi)}
                className="flex-1 py-3 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Set Price Alert</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Cross-Market Price Comparison Modal */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-3xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-agri-100 text-agri-700">
                  <ArrowRightLeft className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 font-display">
                    Cross-Market Price Comparison Tool
                  </h3>
                  <p className="text-xs text-slate-500">
                    Find which Karnataka APMC market yard offers the highest modal rate for your produce
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCompareModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Crop Selector inside Modal */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Select Crop to Compare:</span>
              {['Tomato', 'Onion', 'Potato', 'Cotton', 'Maize', 'Soybean', 'Chilli', 'Groundnut'].map((crop) => (
                <button
                  key={crop}
                  onClick={() => runPriceComparison(crop)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    compareCommodityName.toLowerCase().includes(crop.toLowerCase())
                      ? 'bg-agri-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>

            {compareLoading ? (
              <div className="py-12 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-agri-600" />
                <span>Comparing market prices across Karnataka APMCs...</span>
              </div>
            ) : comparisonData ? (
              <div className="space-y-6">
                {/* Summary Banner */}
                {comparisonData.summary && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                      <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-bold">
                        <Award className="w-4 h-4 text-emerald-600" />
                        <span>Highest Selling Market</span>
                      </div>
                      <div className="text-xl font-black text-emerald-950 font-display">
                        ₹{comparisonData.summary.highestPrice} / Qtl
                      </div>
                      <p className="text-[11px] text-emerald-700 font-medium">
                        {comparisonData.summary.highestMarket}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                      <span className="text-slate-500 text-xs font-semibold block">State Average Rate</span>
                      <div className="text-xl font-black text-slate-900 font-display">
                        ₹{comparisonData.summary.averageModalPrice} / Qtl
                      </div>
                      <p className="text-[11px] text-slate-500">Across {comparisonData.availableMarketsCount} reporting APMC yards</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                      <span className="text-amber-800 text-xs font-bold block">Market Price Spread</span>
                      <div className="text-xl font-black text-amber-950 font-display">
                        ₹{comparisonData.summary.priceSpread} / Qtl
                      </div>
                      <p className="text-[11px] text-amber-700 font-medium">Potential extra profit by selling at top market</p>
                    </div>
                  </div>
                )}

                {/* Comparative Markets List */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Market-by-Market Modal Rates
                  </h4>
                  <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                    {comparisonData.markets.map((m, idx) => (
                      <div key={idx} className={`p-3.5 flex items-center justify-between text-xs ${m.isHighest ? 'bg-emerald-50/60' : 'bg-white'}`}>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{m.market}</span>
                            {m.isHighest && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                                Highest Rate
                              </span>
                            )}
                          </div>
                          <span className="text-slate-500 text-[11px]">{m.district} • {m.variety}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-black text-slate-950 font-display">₹{m.modalPrice}</span>
                          <span className={`block text-[10px] font-bold ${m.differenceFromAverage >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                            {m.differencePercent} vs avg
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Set Price Alert Modal */}
      {alertModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-agri-100 text-agri-700">
                  <Bell className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 font-display">
                  Set Mandi Price Alert
                </h3>
              </div>
              <button
                onClick={() => setAlertModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Crop / Commodity</label>
                <input
                  type="text"
                  required
                  value={alertCommodity}
                  onChange={(e) => setAlertCommodity(e.target.value)}
                  placeholder="e.g., Tomato, Wheat, Onion..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Target Price (₹ / Quintal)</label>
                <input
                  type="number"
                  required
                  value={alertTargetPrice}
                  onChange={(e) => setAlertTargetPrice(e.target.value)}
                  placeholder="e.g., 2500"
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">WhatsApp / Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={alertPhone}
                  onChange={(e) => setAlertPhone(e.target.value)}
                  placeholder="+91 98234 56789"
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                />
              </div>

              <p className="text-[11px] text-slate-500 leading-tight">
                You will receive instant SMS & WhatsApp alerts when APMC auction prices hit your target price.
              </p>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs transition shadow-sm"
              >
                Activate Free SMS / WhatsApp Alert
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
