import React, { useState, useEffect, useMemo } from 'react';
import { 
  Video, 
  Search, 
  Play, 
  Eye, 
  Clock, 
  Globe, 
  ExternalLink,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Filter,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getVideoTutorials } from '../api/client';

// Agriculture-themed fallback image generator / SVG pattern
const FALLBACK_THUMBNAIL = "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80";

export default function VideosPage() {
  const { setActiveVideo, t } = useAuth();
  
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState(['All', 'Pesticides', 'Organic', 'Disease', 'Equipment']);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [loading, setLoading] = useState(true);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    fetchVideos();
  }, [selectedCategory]);

  async function fetchVideos() {
    setLoading(true);
    try {
      const res = await getVideoTutorials({
        category: selectedCategory,
        search
      });
      if (res.success) {
        setVideos(res.videos || []);
        if (res.categories) setCategories(res.categories);
        if (res.categoryCounts) setCategoryCounts(res.categoryCounts);
      }
    } catch (err) {
      console.error('Failed to load videos:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVideos();
  };

  const handleImageError = (id) => {
    setFailedImages(prev => ({ ...prev, [id]: true }));
  };

  // Distinct languages for fast filtering
  const availableLanguages = useMemo(() => {
    const langs = new Set(['All']);
    videos.forEach(v => {
      if (v.language) {
        if (v.language.includes('Hindi')) langs.add('Hindi');
        if (v.language.includes('Kannada')) langs.add('Kannada');
        if (v.language.includes('Telugu')) langs.add('Telugu');
        if (v.language.includes('English')) langs.add('English');
        if (v.language.includes('Tamil')) langs.add('Tamil');
      }
    });
    return Array.from(langs);
  }, [videos]);

  const displayedVideos = useMemo(() => {
    if (selectedLanguage === 'All') return videos;
    return videos.filter(v => v.language && v.language.toLowerCase().includes(selectedLanguage.toLowerCase()));
  }, [videos, selectedLanguage]);

  const getCategoryTheme = (category) => {
    switch (category?.toLowerCase()) {
      case 'pesticides':
        return {
          bg: 'bg-amber-500',
          badge: 'bg-amber-100 text-amber-900 border-amber-300/80',
          pill: 'text-amber-700 bg-amber-50 border-amber-200'
        };
      case 'organic':
        return {
          bg: 'bg-emerald-600',
          badge: 'bg-emerald-100 text-emerald-900 border-emerald-300/80',
          pill: 'text-emerald-700 bg-emerald-50 border-emerald-200'
        };
      case 'disease':
        return {
          bg: 'bg-rose-600',
          badge: 'bg-rose-100 text-rose-900 border-rose-300/80',
          pill: 'text-rose-700 bg-rose-50 border-rose-200'
        };
      case 'equipment':
        return {
          bg: 'bg-sky-600',
          badge: 'bg-sky-100 text-sky-900 border-sky-300/80',
          pill: 'text-sky-700 bg-sky-50 border-sky-200'
        };
      default:
        return {
          bg: 'bg-agri-600',
          badge: 'bg-agri-100 text-agri-900 border-agri-300/80',
          pill: 'text-agri-700 bg-agri-50 border-agri-200'
        };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 sm:space-y-10">
      
      {/* 1. Page Header with Agricultural Badges */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100 text-agri-900 text-xs font-bold uppercase tracking-wider mb-2 border border-agri-300/80 shadow-xs">
            <Video className="w-3.5 h-3.5 text-agri-700" />
            <span>Farming Guides & Agri Educational Hub</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Agricultural Video Masterclasses
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1 max-w-2xl">
            Practical demonstrations from ICAR, Krishi Vigyan Kendras (KVK), and recognized state agricultural universities in Hindi, Kannada, Telugu, English & regional languages.
          </p>
        </div>

        {/* Dynamic Video Counter Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-4 py-2 rounded-2xl bg-white border border-slate-200 shadow-sm text-right">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Available Tutorials
            </span>
            <span className="text-lg sm:text-xl font-black text-agri-700 font-display">
              {displayedVideos.length} Verified Guides
            </span>
          </div>
        </div>
      </div>

      {/* 2. Search & Category Filters Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-xl border border-slate-200 space-y-5">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guides on Safe pesticide spray, Jeevamrutha, Tomato blight, Sprayer calibration..."
              className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none bg-slate-50/70"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  fetchVideos();
                }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Search Guides</span>
          </button>
        </form>

        {/* Categories Bar with Live Counts */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-agri-600" />
              Filter by Topic Category
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              const count = categoryCounts[cat] !== undefined ? categoryCounts[cat] : null;

              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-2xs ${
                    isSelected
                      ? 'bg-agri-600 text-white shadow-sm ring-2 ring-agri-600/30'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60'
                  }`}
                >
                  <span>{cat === 'All' ? 'All Guides' : cat}</span>
                  {count !== null && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Regional Language Quick Filter */}
        {availableLanguages.length > 2 && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 overflow-x-auto text-xs">
            <span className="text-slate-400 font-medium text-[11px] shrink-0">Language:</span>
            {availableLanguages.map((lang) => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition shrink-0 ${
                  selectedLanguage === lang
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Videos Responsive Grid (1 col mobile, 2 cols tablet, 3-4 cols desktop) */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-agri-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">Loading verified agricultural guides...</p>
        </div>
      ) : displayedVideos.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Video className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 font-display">No agricultural videos found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No tutorials matched your search "{search}". Try searching for terms like "pesticide", "organic", "blight", or select "All".
          </p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setSelectedLanguage('All');
            }}
            className="px-5 py-2.5 rounded-xl bg-agri-600 text-white font-bold text-xs shadow-sm hover:bg-agri-700 transition"
          >
            Show All Videos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedVideos.map((vid) => {
            const theme = getCategoryTheme(vid.category);
            const videoId = vid.videoId || (vid.youtubeUrl ? vid.youtubeUrl.split('v=')[1] : 'dQw4w9WgXcQ');
            const youtubeUrl = vid.youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`;
            const thumbnailSrc = failedImages[vid.id]
              ? FALLBACK_THUMBNAIL
              : (vid.thumbnail || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);

            return (
              <div
                key={vid.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-xl transition-all duration-300 group hover:-translate-y-1"
              >
                {/* Real YouTube Thumbnail Container with Safe Fallback */}
                <div 
                  onClick={() => setActiveVideo(vid)}
                  className="relative aspect-video bg-slate-900 overflow-hidden cursor-pointer select-none"
                >
                  <img
                    src={thumbnailSrc}
                    alt={`${vid.title} - ${vid.category} guide`}
                    onError={() => handleImageError(vid.id)}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90"
                    loading="lazy"
                  />

                  {/* Shaded Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-center justify-center">
                    {/* Play Button Overlay */}
                    <div className="w-12 h-12 rounded-full bg-agri-500 text-slate-950 flex items-center justify-center shadow-glow group-hover:scale-115 transition-transform duration-200">
                      <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                    </div>
                  </div>

                  {/* Category Pill on Thumbnail */}
                  <span className={`absolute top-3 left-3 text-[10px] font-extrabold px-2.5 py-0.5 rounded-md text-white shadow-sm ${theme.bg}`}>
                    {vid.category}
                  </span>

                  {/* Duration Badge on Thumbnail */}
                  <span className="absolute bottom-2.5 right-2.5 bg-black/85 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-300" />
                    <span>{vid.duration}</span>
                  </span>
                </div>

                {/* Video Card Content */}
                <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    {/* Source Channel & Language row */}
                    <div className="flex items-center justify-between text-[11px] text-slate-500 gap-1">
                      <span className="font-bold text-slate-700 truncate flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-agri-600 shrink-0" />
                        <span className="truncate">{vid.channel || vid.speaker}</span>
                      </span>
                      <span className="flex items-center gap-1 text-slate-500 shrink-0 bg-slate-100 px-2 py-0.5 rounded-md font-medium text-[10px]">
                        <Globe className="w-3 h-3 text-slate-400" />
                        <span>{vid.language?.split('&')[0]?.split('/')[0]?.trim()}</span>
                      </span>
                    </div>

                    {/* Title (opens modal on click) */}
                    <h3 
                      onClick={() => setActiveVideo(vid)}
                      className="text-base font-extrabold text-slate-950 font-display line-clamp-3 cursor-pointer group-hover:text-agri-700 transition leading-snug"
                    >
                      {vid.title}
                    </h3>

                    {/* Summary */}
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {vid.summary}
                    </p>
                  </div>

                  {/* Bottom Action Row: Views + "Watch on YouTube" button */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1 shrink-0">
                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                      <span>{vid.views}</span>
                    </span>

                    {/* Dedicated Watch on YouTube Button */}
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-800 hover:text-rose-700 text-xs font-bold transition border border-slate-200 hover:border-rose-200 shadow-2xs"
                      title="Open full video in YouTube"
                    >
                      <Play className="w-3 h-3 fill-current text-rose-600" />
                      <span>Watch on YouTube</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-rose-500" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
