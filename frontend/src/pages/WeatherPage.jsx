import React, { useState, useEffect } from 'react';
import { 
  CloudSun, 
  Droplets, 
  Wind, 
  Sun, 
  AlertTriangle, 
  CheckCircle2, 
  MapPin, 
  Search, 
  Compass, 
  Layers, 
  Calendar, 
  Sparkles,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getWeatherAdvisory } from '../api/client';

export default function WeatherPage() {
  const { user, showToast } = useAuth();
  
  const [weatherData, setWeatherData] = useState(null);
  const [districtInput, setDistrictInput] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWeather(user?.district || 'Bengaluru Urban');
  }, []);

  async function fetchWeather(district) {
    setLoading(true);
    try {
      const res = await getWeatherAdvisory({ district });
      if (res.success) {
        setWeatherData(res.weather);
      }
    } catch (err) {
      console.error('Weather load error:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    if (districtInput.trim()) {
      fetchWeather(districtInput.trim());
    }
  };

  if (!weatherData) return null;

  const current = weatherData.current || {};
  const farmingAdvisory = weatherData.farmingAdvisory || weatherData.farmingAdvisories || [];
  const forecast7Days = weatherData.forecast7Days || weatherData.dailyForecast || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-bold uppercase tracking-wider mb-2">
            <CloudSun className="w-3.5 h-3.5 text-sky-600" />
            <span>Agro-Meteorological Advisory</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Weather & Farm Spraying Windows
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Hyper-local agricultural weather forecasts to plan irrigation, fertilizer spraying, and disease defense.
          </p>
        </div>

        {/* Location Search Form */}
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={districtInput}
              onChange={(e) => setDistrictInput(e.target.value)}
              placeholder="Enter District (e.g. Ludhiana, Sehore)..."
              className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition"
          >
            Check
          </button>
        </form>
      </div>

      {/* Main Weather Card */}
      <div className="bg-gradient-to-br from-sky-950 via-slate-900 to-agri-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-sky-800/60 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-800/40 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
              <CloudSun className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Current Farm Location</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-normal">{current.location || weatherData.district?.name || 'Karnataka'}</h2>
            </div>
          </div>
          <span className="text-xs font-medium text-slate-400 self-start sm:self-auto bg-white/5 px-3 py-1 rounded-full border border-white/10">
            Updated {current.lastUpdated || current.lastUpdatedTime || 'Today'}
          </span>
        </div>

        {/* Big Temp & Parameters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Temperature */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-slate-400 text-xs font-medium block">Temperature</span>
            <div className="text-3xl font-black font-display text-white">{current.temperature}°C</div>
            <span className="text-[11px] text-sky-300">Feels like {current.feelsLike}°C</span>
          </div>

          {/* Condition */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-slate-400 text-xs font-medium block">Sky Condition</span>
            <div className="text-base font-bold text-white truncate">{current.condition}</div>
            <span className="text-[11px] text-emerald-400">Daylight Normal</span>
          </div>

          {/* Humidity */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-slate-400 text-xs font-medium block">Relative Humidity</span>
            <div className="text-3xl font-black font-display text-white">{current.humidity}%</div>
            <span className="text-[11px] text-amber-300">Dew Point: {current.dewPoint}</span>
          </div>

          {/* Rain Probability */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-slate-400 text-xs font-medium block">Precipitation</span>
            <div className="text-3xl font-black font-display text-white">{current.precipitationChance ?? current.rainChance ?? 0}%</div>
            <span className="text-[11px] text-slate-300">Shower Risk</span>
          </div>

          {/* Wind Speed */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-slate-400 text-xs font-medium block">Wind Speed</span>
            <div className="text-3xl font-black font-display text-white">{current.windSpeed} <span className="text-xs font-normal">km/h</span></div>
            <span className="text-[11px] text-slate-300">Direction: {current.windDirection || 'N'}</span>
          </div>

          {/* Soil Moisture */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
            <div>
              <span className="text-slate-300 text-xs font-semibold block mb-1">Soil Moisture</span>
              <div className="text-base sm:text-lg font-extrabold font-display text-emerald-400 leading-snug break-words">
                {current.soilMoisture || weatherData.soilProfile?.moisture?.status || 'Good (68%)'}
              </div>
            </div>
            <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
              <span>UV Index:</span>
              <span className="font-bold text-amber-300">{current.uvIndex || '6 (Moderate)'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Farming Advisories Grid */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-slate-950 font-display">
          Field Operations & Advisory Guidelines
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {farmingAdvisory.map((adv, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-3xl border shadow-sm space-y-3 ${
                adv.type === 'success' ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' :
                adv.type === 'warning' ? 'bg-amber-50/70 border-amber-200 text-amber-950' :
                'bg-blue-50/70 border-blue-200 text-blue-950'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  adv.type === 'success' ? 'bg-emerald-200 text-emerald-900' :
                  adv.type === 'warning' ? 'bg-amber-200 text-amber-900' :
                  'bg-blue-200 text-blue-900'
                }`}>
                  {adv.status}
                </span>
                {adv.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {adv.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-600" />}
                {adv.type === 'info' && <Droplets className="w-5 h-5 text-blue-600" />}
              </div>

              <h4 className="text-lg font-extrabold font-display tracking-normal">{adv.title}</h4>
              <p className="text-xs leading-relaxed opacity-90">{adv.description || adv.recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 7-Day Agricultural Forecast Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-950 font-display">7-Day Agricultural Forecast</h3>
            <p className="text-xs text-slate-500">Plan your spraying, plowing, and harvesting schedules in advance.</p>
          </div>
          <Calendar className="w-5 h-5 text-slate-400" />
        </div>

        <div className="space-y-3">
          {forecast7Days.map((day, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-[160px]">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sky-600">
                  <CloudSun className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">{day.day}</h5>
                  <p className="text-[11px] text-slate-500">{day.condition}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 block">Temperature</span>
                  <span className="text-xs font-bold text-slate-900">{day.tempMax}° / {day.tempMin}°C</span>
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 block">Rain Chance</span>
                  <span className={`text-xs font-bold ${day.rainChance > 50 ? 'text-blue-600' : 'text-slate-700'}`}>
                    {day.rainChance}%
                  </span>
                </div>
              </div>

              <div className="flex-1 sm:text-right">
                <span className="inline-block text-[11px] font-semibold px-3 py-1 rounded-xl bg-agri-50 text-agri-900 border border-agri-200">
                  💡 {day.advisory}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
