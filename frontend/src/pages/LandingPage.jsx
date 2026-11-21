import React, { useState, useEffect } from 'react';
import { 
  ScanSearch, 
  TrendingUp, 
  Store, 
  CloudSun, 
  BookOpen, 
  Video, 
  ShoppingBag, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  ChevronRight, 
  Play, 
  PhoneCall, 
  Users, 
  Award,
  Zap,
  Leaf,
  Droplets,
  BadgeCheck,
  TrendingDown,
  Globe,
  Star,
  MessageSquare,
  Send,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  getMandiPrices, 
  getWeatherAdvisory, 
  getProducts, 
  getVideoTutorials,
  getRatingSummary,
  submitRating 
} from '../api/client';

export default function LandingPage() {
  const { setActiveTab, t, setActiveVideo, setActiveProduct, addToCart } = useAuth();
  const [topMandis, setTopMandis] = useState([]);
  const [weatherPreview, setWeatherPreview] = useState(null);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredVideos, setFeaturedVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Rating and feedback state
  const [ratingSummary, setRatingSummary] = useState({
    averageRating: 0,
    totalRatings: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    percentages: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  });
  const [recentReviews, setRecentReviews] = useState([]);
  const [selectedStars, setSelectedStars] = useState(0);
  const [hoveredStars, setHoveredStars] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingStatus, setRatingStatus] = useState(null);

  useEffect(() => {
    async function loadLandingData() {
      try {
        const [mandiRes, weatherRes, prodRes, videoRes, ratingRes] = await Promise.all([
          getMandiPrices({ limit: 6 }).catch(() => ({ success: false })),
          getWeatherAdvisory().catch(() => ({ success: false })),
          getProducts().catch(() => ({ success: false })),
          getVideoTutorials().catch(() => ({ success: false })),
          getRatingSummary().catch(() => ({ success: false }))
        ]);

        if (mandiRes?.success) setTopMandis(mandiRes.mandis.slice(0, 6));
        if (weatherRes?.success) setWeatherPreview(weatherRes.weather);
        if (prodRes?.success) setFeaturedProducts(prodRes.products.slice(0, 4));
        if (videoRes?.success) setFeaturedVideos(videoRes.videos.slice(0, 3));
        if (ratingRes?.success && ratingRes.summary) {
          setRatingSummary(ratingRes.summary);
          setRecentReviews(ratingRes.recentFeedback || []);
        }
      } catch (err) {
        console.error('Error loading landing page data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadLandingData();
  }, []);

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStars || selectedStars < 1 || selectedStars > 5) {
      setRatingStatus({ type: 'error', message: 'Please select a rating between 1 and 5 stars.' });
      return;
    }

    setSubmittingRating(true);
    setRatingStatus(null);

    try {
      const res = await submitRating({
        stars: selectedStars,
        feedback: feedbackText
      });

      if (res.success) {
        setRatingStatus({
          type: 'success',
          message: res.message || 'Thank you for your rating!'
        });
        if (res.summary) {
          setRatingSummary(res.summary);
        }
        if (res.recentFeedback) {
          setRecentReviews(res.recentFeedback);
        }
        setSelectedStars(0);
        setFeedbackText('');
      } else {
        setRatingStatus({
          type: 'error',
          message: res.message || 'Failed to submit rating.'
        });
      }
    } catch (err) {
      setRatingStatus({
        type: 'error',
        message: err.message || 'Failed to submit rating. Please try again.'
      });
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <div className="space-y-12 md:space-y-20 pb-16">
      {/* 1. HERO SECTION (Starts naturally below compact header with proper breathing room) */}
      <section className="relative overflow-hidden pt-6 md:pt-10 pb-10 md:pb-16 bg-gradient-to-b from-agri-50/60 via-white to-slate-50 border-b border-slate-200/60">
        {/* Background Glowing Blobs */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-agri-300/20 via-emerald-200/15 to-harvest-200/20 blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Headlines & CTAs */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100/90 text-agri-900 border border-agri-300/80 text-xs font-bold shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-agri-700" />
                <span>Next-Gen AI Crop Doctor & Direct Mandi Trading</span>
              </div>

              {/* Main Headline */}
              <h1 className="hero-headline text-4xl sm:text-5xl lg:text-[56px] font-extrabold text-slate-950 tracking-[0.005em] leading-[1.15] font-display">
                From Seed To Market, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-agri-700 via-agri-600 to-emerald-500">
                  Everything a Kisan Needs.
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {t('heroSubtitle')}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => setActiveTab('scanner')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-extrabold text-base transition-all duration-300 shadow-glow hover:scale-105 group"
                >
                  <ScanSearch className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                  <span>{t('scanCropCta')}</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => setActiveTab('mandi')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-base border border-slate-200 shadow-sm transition"
                >
                  <TrendingUp className="w-5 h-5 text-agri-600" />
                  <span>{t('mandiRatesCta')}</span>
                </button>

                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-harvest-100 hover:bg-harvest-200 text-harvest-900 font-bold text-base border border-harvest-300/80 transition"
                >
                  <Store className="w-5 h-5 text-harvest-700" />
                  <span>{t('sellCropCta')}</span>
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  38+ Plant Diseases Detected
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Real-time APMC Mandi Rates
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  0% Middleman Commission
                </span>
              </div>
            </div>

            {/* Right Column: Interactive Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200/80">
                {/* Floating Badge */}
                <div className="absolute -top-4 -right-4 bg-slate-900 text-white px-4 py-2 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-float">
                  <Sparkles className="w-4 h-4 text-agri-400" />
                  <span>90% AI Accuracy</span>
                </div>

                {/* Leaf Scan Simulator Preview Card */}
                <div className="space-y-4">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-950">
                    <img
                      src="/images/tomato-early-blight-hero.jpg"
                      alt="Tomato leaf displaying early blight symptoms undergoing AI diagnosis scan"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                    
                    {/* Simulated Laser Scanning Bar */}
                    <div className="absolute top-0 left-0 right-0 h-1 scanner-laser animate-scan" />

                    <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] text-agri-400 font-semibold uppercase">AI Diagnosis Result</p>
                          <h4 className="text-sm font-bold">Tomato Early Blight</h4>
                        </div>
                        <span className="text-xs font-extrabold px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          97.4% Match
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Buttons inside Card */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-xl bg-agri-50 border border-agri-200">
                      <span className="text-[11px] text-slate-500 block">Recommended Cure</span>
                      <span className="text-xs font-bold text-agri-900">Kavach Pro (Chlorothalonil)</span>
                    </div>
                    <div className="p-3 rounded-xl bg-harvest-50 border border-harvest-200">
                      <span className="text-[11px] text-slate-500 block">Nashik Mandi Rate</span>
                      <span className="text-xs font-bold text-harvest-900">₹2,250 / Quintal ▲</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('scanner')}
                    className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-2"
                  >
                    <span>Test Leaf Scanner Demo</span>
                    <ChevronRight className="w-4 h-4 text-agri-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE MANDI TICKER & WEATHER BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Weather Widget */}
          <div className="lg:col-span-4 bg-gradient-to-br from-agri-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-agri-800/80 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CloudSun className="w-5 h-5 text-agri-400" />
                  <h3 className="font-bold text-sm font-display tracking-wide uppercase text-agri-300">
                    Live Agro Weather
                  </h3>
                </div>
                <span className="text-[11px] bg-agri-500/20 text-agri-300 px-2 py-0.5 rounded-full border border-agri-500/30">
                  {weatherPreview?.current.location || 'Nashik, Maharashtra'}
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-5xl font-black font-display text-white">
                  {weatherPreview?.current.temperature || 28}°C
                </span>
                <span className="text-sm text-agri-200 font-medium">
                  {weatherPreview?.current.condition || 'Partly Cloudy'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-slate-300">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-slate-400 text-[10px] block">Humidity</span>
                  <span className="font-bold text-white">{weatherPreview?.current.humidity || 65}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-slate-400 text-[10px] block">Rain Probability</span>
                  <span className="font-bold text-emerald-400">{weatherPreview?.current.precipitationChance || 20}%</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('weather')}
              className="mt-4 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5"
            >
              <span>View 7-Day Farming Forecast</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mandi Rates Ticker Grid */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-xl border border-slate-200/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-agri-600" />
                  <h3 className="font-bold text-base text-slate-900 font-display">
                    {t('mandiTickerTitle')} (APMC Today)
                  </h3>
                </div>
                <button
                  onClick={() => setActiveTab('mandi')}
                  className="text-xs font-bold text-agri-700 hover:text-agri-800 flex items-center gap-1"
                >
                  <span>Explore 50+ Mandis</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {topMandis.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => setActiveTab('mandi')}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-agri-50/60 border border-slate-200/80 hover:border-agri-300 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {m.commodity.split(' (')[0]}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded flex items-center gap-0.5 ${
                        m.trendDirection === 'up' ? 'text-emerald-700 bg-emerald-100' : 'text-red-700 bg-red-100'
                      }`}>
                        {m.trendDirection === 'up' ? '▲' : '▼'} {m.trend}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {m.market}
                    </p>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-sm font-black text-slate-950 font-display">
                        ₹{m.modalPrice.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">/ Qtl</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Prices updated directly from Ministry of Agriculture & APMC Mandis</span>
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Live Mandi Stream
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KEY PLATFORM FEATURES (7 Pillars of BeejToBaazar) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <span className="px-3 py-1 rounded-full bg-agri-100 text-agri-800 text-xs font-bold uppercase tracking-wider">
            All-in-One Kisan Ecosystem
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 font-display">
            Designed for Every Stage of Your Farming Journey
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            From diagnosis in the field to negotiating prices in the Mandi, BeejToBaazar provides seamless digital tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              id: 'scanner',
              title: 'AI Crop Disease Doctor',
              desc: 'Scan leaf symptoms using your phone camera to get instant pathogen diagnosis, organic cures & chemical spray ratios.',
              icon: ScanSearch,
              color: 'text-emerald-600',
              bg: 'bg-emerald-50',
              border: 'border-emerald-200'
            },
            {
              id: 'mandi',
              title: 'Live Mandi Price Intelligence',
              desc: 'Track daily APMC auction rates, 30-day historical trends, and price alerts across Indian states.',
              icon: TrendingUp,
              color: 'text-amber-600',
              bg: 'bg-amber-50',
              border: 'border-amber-200'
            },
            {
              id: 'marketplace',
              title: 'Direct Farmer Marketplace',
              desc: 'Sell your harvested wheat, paddy, tomatoes, and vegetables directly to bulk millers with zero middleman deductions.',
              icon: Store,
              color: 'text-blue-600',
              bg: 'bg-blue-50',
              border: 'border-blue-200'
            },
            {
              id: 'weather',
              title: 'Agro-Climatic Advisory',
              desc: 'Hyper-local weather forecasts, humidity warnings, and optimal spray/harvest windows tailored to your village.',
              icon: CloudSun,
              color: 'text-sky-600',
              bg: 'bg-sky-50',
              border: 'border-sky-200'
            },
            {
              id: 'knowledge',
              title: 'Agronomy Knowledge Base',
              desc: 'Scientific crop guides, NPK fertilizer calculators, and simple application steps for PM-KISAN & PMFBY subsidies.',
              icon: BookOpen,
              color: 'text-purple-600',
              bg: 'bg-purple-50',
              border: 'border-purple-200'
            },
            {
              id: 'videos',
              title: 'Vernacular Agri Masterclasses',
              desc: 'Step-by-step video tutorials in Hindi, Punjabi, Marathi, Kannada, and Telugu from university agronomists.',
              icon: Video,
              color: 'text-rose-600',
              bg: 'bg-rose-50',
              border: 'border-rose-200'
            },
            {
              id: 'products',
              title: 'Certified Bio-Store',
              desc: 'Order certified bio-fungicides, micronutrients, sticky traps, and seeds delivered directly to your farm gate.',
              icon: ShoppingBag,
              color: 'text-teal-600',
              bg: 'bg-teal-50',
              border: 'border-teal-200'
            },
            {
              id: 'profile',
              title: 'Digital Kisan Farm Log',
              desc: 'Maintain your farm acreage, past disease treatment history, and active harvest inventory in one clean profile.',
              icon: ShieldCheck,
              color: 'text-agri-700',
              bg: 'bg-agri-50',
              border: 'border-agri-200'
            }
          ].map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.id}
                onClick={() => setActiveTab(feature.id)}
                className={`p-6 rounded-3xl bg-white border ${feature.border} shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col justify-between hover:-translate-y-1`}
              >
                <div className="space-y-4">
                  <div className={`w-12 h-12 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
                <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-agri-700 group-hover:text-agri-800">
                  <span>Explore Feature</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. HOW IT WORKS (4 Step Visual Flow) */}
      <section className="bg-slate-900 text-white py-16 md:py-20 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 md:px-12 border border-slate-800 shadow-2xl">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="px-3 py-1 rounded-full bg-agri-500/20 text-agri-400 text-xs font-bold uppercase tracking-wider border border-agri-500/30">
              Step-by-Step Flow
            </span>
            <h2 className="text-3xl sm:text-4xl font-black font-display">
              {t('howItWorks')}
            </h2>
            <p className="text-slate-400 text-sm">
              Simple 4-step cycle from sowing the seed to maximizing your mandi profits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: t('step1Title') || 'Plan Your Farming',
                desc: t('step1Desc') || 'Explore crop information, seeds, agricultural inputs and cultivation guidance.',
                icon: Leaf
              },
              {
                step: '02',
                title: t('step2Title') || 'Detect Crop Diseases',
                desc: t('step2Desc') || 'Upload crop images and use Gemini Vision AI to identify possible diseases and symptoms.',
                icon: ScanSearch
              },
              {
                step: '03',
                title: t('step3Title') || 'Get Smart Farming Guidance',
                desc: t('step3Desc') || 'Receive disease-specific treatment information, nutrient guidance, weather updates and agricultural recommendations.',
                icon: Droplets
              },
              {
                step: '04',
                title: t('step4Title') || 'Connect to Markets',
                desc: t('step4Desc') || 'Explore mandi prices, list crops and connect with potential buyers.',
                icon: TrendingUp
              }
            ].map((stepItem, idx) => {
              const StepIcon = stepItem.icon;
              return (
                <div
                  key={idx}
                  className="relative p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-4 flex flex-col justify-between hover:border-agri-500/40 transition-colors duration-200"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black font-display text-agri-400">
                        {stepItem.step}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-agri-500/20 text-agri-400 flex items-center justify-center">
                        <StepIcon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-white mb-2 font-display">
                      {stepItem.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {stepItem.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-4">
            <button
              onClick={() => setActiveTab('scanner')}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-agri-500 hover:bg-agri-400 text-slate-950 font-extrabold text-sm transition shadow-glow"
            >
              <ScanSearch className="w-5 h-5" />
              <span>Start Free AI Disease Scan</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. FEATURED AGRI-STORE CURES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-agri-700 uppercase tracking-wider">
              Verified Crop Protection
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 font-display">
              Recommended Fungicides & Bio-Fertilizers
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs font-bold text-agri-700 hover:text-agri-800 flex items-center gap-1"
          >
            <span>View All Store Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-lg transition group"
            >
              <div className="relative aspect-square bg-white p-3 border-b border-slate-100 overflow-hidden flex items-center justify-center">
                <img
                  src={p.image}
                  alt={`${p.name} - certified ${p.category} product`}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-amber-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-sm">
                  {p.discount}
                </span>
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-agri-700 uppercase tracking-wider block">
                    {p.category}
                  </span>
                  <h3 className="text-xs font-bold text-slate-900 line-clamp-2 mt-0.5">
                    {p.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-1">
                    {p.activeIngredient}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-black text-slate-900 font-display">
                      ₹{p.price}
                    </span>
                    <span className="text-[10px] text-slate-400 line-through ml-1.5">
                      ₹{p.originalPrice}
                    </span>
                  </div>
                  <button
                    onClick={() => addToCart(p)}
                    className="px-3 py-1.5 rounded-xl bg-agri-600 hover:bg-agri-700 text-white text-xs font-bold transition shadow-sm"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FEATURED VIDEO MASTERCLASSES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-agri-700 uppercase tracking-wider">
              Farmer Education Hub
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 font-display">
              Practical Agronomy Video Masterclasses
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('videos')}
            className="text-xs font-bold text-agri-700 hover:text-agri-800 flex items-center gap-1"
          >
            <span>Watch All Tutorials</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredVideos.map((v) => (
            <div
              key={v.id}
              onClick={() => setActiveVideo(v)}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden cursor-pointer group hover:shadow-xl transition"
            >
              <div className="relative aspect-video bg-slate-950 overflow-hidden">
                <img
                  src={v.thumbnail || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`}
                  alt={`${v.title} - agricultural video masterclass`}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80";
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-85"
                />
                <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-agri-500 text-slate-950 flex items-center justify-center shadow-glow group-hover:scale-110 transition">
                    <Play className="w-6 h-6 fill-slate-950 ml-0.5" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  {v.duration}
                </span>
              </div>

              <div className="p-5 space-y-2">
                <span className="text-[10px] font-bold text-agri-700 bg-agri-50 px-2 py-0.5 rounded-full border border-agri-200">
                  {v.category}
                </span>
                <h3 className="text-sm font-bold text-slate-900 line-clamp-2 font-display group-hover:text-agri-700 transition">
                  {v.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {v.summary}
                </p>
                <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>{v.speaker}</span>
                  <span>{v.views}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. PLATFORM CORE CAPABILITIES */}
      <section className="bg-gradient-to-r from-agri-950 via-slate-950 to-agri-900 text-white py-14 md:py-16 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 md:px-12 border border-agri-800/60 shadow-2xl">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase tracking-wider border border-emerald-500/30">
              Core Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-display text-white">
              Intelligent Technology for Indian Agriculture
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Empowering farmers from sowing to selling with verified digital tools
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                id: '01',
                title: t('capability1Title') || 'AI-Powered Crop Intelligence',
                desc: t('capability1Desc') || 'Gemini-powered crop image analysis and agricultural assistance.',
                icon: Sparkles,
                accentColor: 'text-agri-400',
                badgeBg: 'bg-agri-500/20 text-agri-400 border-agri-500/30'
              },
              {
                id: '02',
                title: t('capability2Title') || 'Multilingual Farmer Support',
                desc: t('capability2Desc') || 'Agricultural information in supported Indian languages.',
                icon: Globe,
                accentColor: 'text-emerald-400',
                badgeBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
              },
              {
                id: '03',
                title: t('capability3Title') || 'Smart Farming Insights',
                desc: t('capability3Desc') || 'Weather information, crop guidance and mandi intelligence.',
                icon: CloudSun,
                accentColor: 'text-amber-400',
                badgeBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
              },
              {
                id: '04',
                title: t('capability4Title') || 'Farm-to-Market Ecosystem',
                desc: t('capability4Desc') || 'Agricultural input discovery, crop listings and buyer connections.',
                icon: ShoppingBag,
                accentColor: 'text-sky-400',
                badgeBg: 'bg-sky-500/20 text-sky-400 border-sky-500/30'
              }
            ].map((cap, idx) => {
              const CapIcon = cap.icon;
              return (
                <div
                  key={idx}
                  className="relative p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/90 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${cap.badgeBg}`}>
                        <CapIcon className="w-5 h-5" />
                      </div>
                      <span className={`text-xl font-black font-display ${cap.accentColor}`}>
                        {cap.id}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white font-display leading-snug">
                      {cap.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {cap.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. RATE BEEJTOBAAZAR — COMMUNITY FEEDBACK & LIVE RATINGS */}
      <section className="mx-4 sm:mx-6 lg:mx-8 px-5 sm:px-8 lg:px-12 py-12 md:py-16 rounded-3xl bg-white border border-slate-200/80 shadow-sm relative overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-agri-100/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto space-y-10 relative z-10">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-100/90 text-agri-900 border border-agri-300/80 text-xs font-bold shadow-sm">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>Farmer Feedback & Trust</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-display text-slate-900 tracking-tight">
              Rate BeejToBaazar
            </h2>
            <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Help us improve digital agriculture in India. Share your experience with our AI Crop Doctor, live Mandi rates, and direct marketplace.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Interactive Rating Form */}
            <div className="lg:col-span-6 bg-slate-50/80 rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-agri-600" />
                  <span>Leave Your Rating</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Select a star rating and leave optional feedback to help us serve Indian farmers better.
                </p>
              </div>

              {/* Status notifications */}
              {ratingStatus && (
                <div
                  className={`p-4 rounded-xl text-xs sm:text-sm font-medium flex items-start gap-3 transition-all ${
                    ratingStatus.type === 'success'
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}
                >
                  {ratingStatus.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <p className="flex-1 leading-relaxed">{ratingStatus.message}</p>
                </div>
              )}

              <form onSubmit={handleRatingSubmit} className="space-y-5">
                {/* 5-Star interactive selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Your Rating <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-2 sm:gap-3">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isFilled = star <= (hoveredStars || selectedStars);
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setSelectedStars(star)}
                          onMouseEnter={() => setHoveredStars(star)}
                          onMouseLeave={() => setHoveredStars(0)}
                          className="p-1 rounded-lg hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all cursor-pointer"
                          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                        >
                          <Star
                            className={`w-8 h-8 sm:w-9 sm:h-9 transition-transform duration-150 ${
                              isFilled
                                ? 'fill-amber-400 text-amber-500 scale-110'
                                : 'text-slate-300 hover:text-slate-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  {/* Rating Label Indicator */}
                  <div className="text-xs font-semibold text-slate-600 min-h-[1.25rem]">
                    {(hoveredStars || selectedStars) > 0 && (
                      <span className="text-agri-700">
                        {
                          ['Poor', 'Fair', 'Good', 'Very Good', 'Outstanding!'][
                            (hoveredStars || selectedStars) - 1
                          ]
                        }
                      </span>
                    )}
                  </div>
                </div>

                {/* Optional Feedback */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label
                      htmlFor="feedback-text"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Feedback & Suggestions <span className="text-slate-400 font-normal lowercase">(optional)</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {feedbackText.length}/500
                    </span>
                  </div>
                  <textarea
                    id="feedback-text"
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value.slice(0, 500))}
                    placeholder="Tell us about your experience using the AI scanner, mandi price transparency, or selling crops..."
                    rows={4}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-agri-500 focus:ring-2 focus:ring-agri-200 outline-none transition-all placeholder:text-slate-400 bg-white"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submittingRating || selectedStars === 0}
                  className={`w-full py-3 px-5 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    submittingRating || selectedStars === 0
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white shadow-agri-600/20 hover:shadow-lg active:scale-[0.99]'
                  }`}
                >
                  {submittingRating ? (
                    <span className="inline-flex items-center gap-2">
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                      Submitting Rating...
                    </span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Rating</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Live Rating Summary & Real Breakdown */}
            <div className="lg:col-span-6 space-y-6">
              {/* Summary Card */}
              <div className="bg-slate-50/80 rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Overall Rating
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl sm:text-5xl font-black font-display text-slate-900 tracking-tight">
                        {ratingSummary.totalRatings > 0 ? ratingSummary.averageRating.toFixed(1) : '0.0'}
                      </span>
                      <span className="text-lg text-slate-400 font-bold">/ 5.0</span>
                    </div>
                  </div>

                  {/* Rating Stars Visual */}
                  <div className="space-y-1 text-left sm:text-right">
                    <div className="flex items-center gap-1 sm:justify-end">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const filled = star <= Math.round(ratingSummary.averageRating);
                        return (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              filled && ratingSummary.totalRatings > 0
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      {ratingSummary.totalRatings === 1
                        ? '1 verified rating'
                        : `${ratingSummary.totalRatings} verified ratings`}
                    </p>
                  </div>
                </div>

                {/* Rating Distribution Breakdown */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Rating Distribution
                  </h4>
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = ratingSummary.distribution?.[stars] || 0;
                    const percent = ratingSummary.percentages?.[stars] || 0;
                    return (
                      <div key={stars} className="flex items-center gap-3 text-xs">
                        <span className="w-12 font-semibold text-slate-600 flex items-center gap-1 shrink-0">
                          {stars} <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 inline" />
                        </span>
                        <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-agri-500 to-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="w-12 text-right text-slate-500 font-medium shrink-0">
                          {count} ({percent}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Community Feedback */}
              {recentReviews.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-agri-600" />
                    <span>Recent Farmer Feedback</span>
                  </h4>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {recentReviews
                      .filter((r) => r.feedback && r.feedback.trim().length > 0)
                      .slice(0, 4)
                      .map((review, idx) => (
                        <div
                          key={review.id || idx}
                          className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5 shadow-sm"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= review.stars
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-[10px] text-slate-400">
                              {review.createdAt
                                ? new Date(review.createdAt).toLocaleDateString('en-IN', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })
                                : 'Recent'}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed italic">
                            "{review.feedback}"
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
