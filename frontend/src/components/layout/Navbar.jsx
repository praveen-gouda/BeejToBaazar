import React, { useState, useEffect, useRef } from 'react';
import { 
  Sprout, 
  ShoppingBag, 
  User, 
  Globe, 
  Menu, 
  X, 
  ChevronDown,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Video,
  Store,
  Layers,
  TrendingUp,
  ShoppingBasket,
  CloudSun,
  Bot,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ onOpenCart }) {
  const { 
    activeTab, 
    setActiveTab, 
    language, 
    setLanguage, 
    supportedLanguages: langList,
    t, 
    user, 
    logout, 
    cartItemCount 
  } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [navMoreOpen, setNavMoreOpen] = useState(false);

  const langDropdownRef = useRef(null);
  const userDropdownRef = useRef(null);
  const navMoreDropdownRef = useRef(null);

  const languages = langList || [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
    { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
    { code: 'bn', label: 'Bengali', native: 'বাংলা' },
    { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
    { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
    { code: 'as', label: 'Assamese', native: 'অসমীয়া' }
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target)) {
        setLangDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
      if (navMoreDropdownRef.current && !navMoreDropdownRef.current.contains(event.target)) {
        setNavMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    setNavMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isItemActive = (id) => {
    if (id === 'land-soil') {
      return ['soil', 'soil-health', 'drainage', 'smart-drainage', 'land-soil', 'land-soil-intelligence'].includes(activeTab);
    }
    return activeTab === id;
  };

  // Primary 5 navigation items displayed prominently on desktop
  const primaryNavItems = [
    { 
      id: 'scanner', 
      label: t('navScanner') || 'AI Disease Scanner', 
      icon: Sparkles,
      highlight: true 
    },
    { 
      id: 'land-soil', 
      label: t('navLandSoil') || 'Land & Soil', 
      icon: Layers 
    },
    { 
      id: 'mandi', 
      label: t('navMandi') || 'Mandi Prices', 
      icon: TrendingUp 
    },
    { 
      id: 'marketplace', 
      label: t('navSell') || 'Marketplace', 
      icon: ShoppingBasket 
    },
    { 
      id: 'weather', 
      label: t('navWeather') || 'Weather Advisory', 
      icon: CloudSun 
    }
  ];

  // Secondary 3 navigation items collapsed into the "More" dropdown on desktop
  const secondaryNavItems = [
    { 
      id: 'knowledge', 
      label: t('navKnowledge') || 'Crop Knowledge', 
      desc: t('farmingGuides') || 'Farming Guides & Best Practices',
      icon: BookOpen 
    },
    { 
      id: 'videos', 
      label: t('navVideos') || 'Agri Videos', 
      desc: t('watchOnYoutube') || 'Native Language Video Tutorials',
      icon: Video 
    },
    { 
      id: 'products', 
      label: t('navProducts') || 'Agri Store', 
      desc: 'Certified Seeds, Fertilizers & Bio-Inputs',
      icon: Store 
    }
  ];

  // Full list of 8 items for mobile drawer
  const allNavItems = [...primaryNavItems, ...secondaryNavItems];

  const isSecondaryActive = secondaryNavItems.some(item => isItemActive(item.id));
  const currentLang = languages.find(l => l.code === language) || languages[0];

  return (
    <header className="w-full max-w-full bg-white border-b border-slate-200 box-border sticky top-0 z-40 backdrop-blur-md bg-white/95 transition-shadow shadow-xs">
      {/* 1. Top Compact Announcement Banner */}
      <div className="bg-agri-900 text-agri-100 text-[11px] font-medium h-7 flex items-center px-3 sm:px-4 box-border">
        <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto w-full flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="truncate">
              🌾 <strong>BeejToBaazar</strong> – India's Leading Sowing to Mandi Platform
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a 
              href="tel:18001801551" 
              className="flex items-center gap-1.5 text-emerald-300 hover:text-white transition text-[11px] whitespace-nowrap"
            >
              <PhoneCall className="w-3 h-3 text-emerald-400 shrink-0" />
              <span><span className="hidden sm:inline">Kisan Helpline: </span><strong>1800-180-1551</strong></span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Main Responsive Navigation Bar */}
      <div className="w-full max-w-7xl 2xl:max-w-screen-2xl mx-auto px-3 sm:px-4 lg:px-6 box-border">
        <div className="flex items-center justify-between h-16 md:h-17 gap-2 min-w-0 w-full">
          
          {/* LEFT SECTION: Logo & Brand Identity */}
          <div className="flex items-center gap-3 shrink-0">
            <div 
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2 cursor-pointer group select-none shrink-0"
              title="BeejToBaazar Home"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-agri-700 via-agri-600 to-agri-500 flex items-center justify-center shadow-sm group-hover:scale-105 transition-all duration-200 shrink-0">
                <Sprout className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div className="shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg md:text-xl font-extrabold text-slate-950 tracking-normal font-display whitespace-nowrap">
                    Beej<span className="text-agri-600">To</span>Baazar
                  </span>
                  <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300/60 hidden sm:inline-block leading-none">
                    Kisan
                  </span>
                </div>
                <p className="text-[9px] text-slate-400 font-medium leading-none hidden 2xl:block mt-0.5">
                  बीज से लेकर बाज़ार तक • From Seed to Market
                </p>
              </div>
            </div>

            {/* AI Krishi Assistant shortcut (visible on 2XL screens) */}
            <button
              onClick={() => handleNavClick('scanner')}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/80 text-[11px] font-bold transition shrink-0 shadow-2xs"
              title="AI Krishi Assistant"
            >
              <Bot className="w-3.5 h-3.5 text-emerald-600" />
              <span>Krishi AI</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            </button>
          </div>

          {/* CENTER SECTION: Dynamic Navigation (Primary 5 + More Dropdown) */}
          <nav className="hidden xl:flex items-center justify-center gap-1 xl:gap-1.5 2xl:gap-2 min-w-0 flex-1 px-1">
            {primaryNavItems.map((item) => {
              const active = isItemActive(item.id);
              
              if (item.highlight) {
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 2xl:px-3 rounded-xl text-[11px] 2xl:text-xs font-bold whitespace-nowrap transition-all duration-150 shrink-0 leading-normal ${
                      active
                        ? 'bg-agri-600 text-white shadow-sm ring-1 ring-agri-700'
                        : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/90 shadow-2xs'
                    }`}
                  >
                    <item.icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-emerald-700'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 2xl:px-2.5 rounded-xl text-[11px] 2xl:text-xs font-semibold whitespace-nowrap transition-all duration-150 shrink-0 leading-normal ${
                    active
                      ? 'text-agri-700 bg-agri-50 font-bold border border-agri-200/80 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <item.icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-agri-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Smart "More..." Dropdown for secondary items */}
            <div className="relative shrink-0" ref={navMoreDropdownRef}>
              <button
                onClick={() => setNavMoreOpen(!navMoreOpen)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] 2xl:text-xs font-semibold whitespace-nowrap transition-all duration-150 leading-normal ${
                  isSecondaryActive || navMoreOpen
                    ? 'text-agri-700 bg-agri-50 font-bold border border-agri-200/80 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50 border border-transparent'
                }`}
                aria-expanded={navMoreOpen}
                aria-label="More agricultural tools"
              >
                <span>{t('navMore') || 'More'}</span>
                {isSecondaryActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-agri-600 animate-pulse shrink-0" />
                )}
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 shrink-0 ${navMoreOpen ? 'rotate-180' : ''}`} />
              </button>

              {navMoreOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-[min(18rem,calc(100vw-2rem))] w-72 min-w-[18rem] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 animate-fadeIn">
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {t('navMore') || 'More Agricultural Tools'}
                  </div>
                  {secondaryNavItems.map((item) => {
                    const active = isItemActive(item.id);
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-start gap-2.5 transition ${
                          active
                            ? 'bg-agri-50 text-agri-700 font-bold border-l-3 border-agri-600'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          active ? 'bg-agri-100 text-agri-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          <item.icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] 2xl:text-xs font-semibold text-slate-900 leading-tight">{item.label}</p>
                          <p className="text-[10px] text-slate-500 font-medium leading-tight break-words mt-0.5">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* RIGHT SECTION: Compact Language Selector, Cart, User Profile / Login */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
            {/* Language Selector */}
            <div className="relative shrink-0" ref={langDropdownRef}>
              <button
                onClick={() => {
                  setLangDropdownOpen(!langDropdownOpen);
                  setUserDropdownOpen(false);
                  setNavMoreOpen(false);
                }}
                className="flex items-center gap-1.5 px-2 py-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition shrink-0 shadow-2xs"
                aria-label="Select Language"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-agri-600 shrink-0" />
                <span className="max-w-[70px] sm:max-w-[85px] truncate text-xs font-semibold">
                  {currentLang.native}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 max-h-80 overflow-y-auto bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-fadeIn scrollbar-thin">
                  <div className="px-3.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Language / भाषा
                  </div>
                  {languages.map((l) => {
                    const isSelected = language === l.code;
                    return (
                      <button
                        key={l.code}
                        onClick={() => {
                          setLanguage(l.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between font-medium transition ${
                          isSelected
                            ? 'bg-agri-50 text-agri-700 font-bold border-l-3 border-agri-600'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-semibold truncate">{l.native}</span>
                          <span className="text-[10px] text-slate-400 truncate">{l.label}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-agri-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Kisan Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5 shrink-0 shadow-2xs"
              aria-label="Open Shopping Cart"
              title="Kisan Cart"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-agri-600 shrink-0" />
              <span className="hidden lg:inline text-xs font-semibold">Cart</span>
              {cartItemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold leading-none">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Profile (Avatar only) vs Login Button (Clean, Non-overflowing) */}
            {user ? (
              <div className="relative shrink-0" ref={userDropdownRef}>
                <button
                  onClick={() => {
                    setUserDropdownOpen(!userDropdownOpen);
                    setLangDropdownOpen(false);
                    setNavMoreOpen(false);
                  }}
                  title={user.name ? `${user.name} (Click for profile)` : 'Farmer Profile'}
                  aria-label="Farmer Profile Menu"
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-agri-700 via-agri-600 to-emerald-600 text-white font-bold text-xs uppercase shadow-sm ring-2 ring-agri-300 hover:ring-agri-500 hover:scale-105 active:scale-95 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-agri-600 select-none cursor-pointer shrink-0"
                >
                  {user.avatar || user.profilePhoto ? (
                    <img
                      src={user.avatar || user.profilePhoto}
                      alt={user.name || 'Farmer avatar'}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span>{user.name ? user.name.trim()[0].toUpperCase() : '👤'}</span>
                  )}
                </button>

                {/* Profile Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-xl border border-slate-200 py-3 z-50 animate-fadeIn">
                    <div className="px-4 pb-3 border-b border-slate-100 space-y-1">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-agri-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-inner">
                          {user.name ? user.name.trim()[0].toUpperCase() : '👤'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-black text-slate-950 truncate font-display">
                            {user.name || 'Registered Farmer'}
                          </p>
                          <p className="text-[11px] text-slate-500 font-medium truncate">
                            {user.mobile || user.email || 'Kisan User'}
                          </p>
                        </div>
                      </div>

                      <div className="pt-1.5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          ✓ Verified Kisan Account
                        </span>
                        {user.farmSizeAcres && (
                          <span className="text-[10px] text-slate-500 font-semibold">
                            {user.farmSizeAcres} Acres
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          handleNavClick('profile');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-agri-700 flex items-center gap-2.5 font-semibold transition"
                      >
                        <User className="w-4 h-4 text-agri-600 shrink-0" />
                        <span>My Profile</span>
                      </button>

                      <button
                        onClick={() => {
                          handleNavClick('profile');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-agri-700 flex items-center gap-2.5 font-semibold transition"
                      >
                        <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>My Farm & Farm Listings</span>
                      </button>

                      {user && (user.role === 'admin' || user.isAdmin) && (
                        <button
                          onClick={() => {
                            handleNavClick('admin');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-amber-800 bg-amber-50 hover:bg-amber-100 flex items-center gap-2.5 font-bold transition border-t border-amber-200"
                        >
                          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                          <span>Admin Control Console</span>
                        </button>
                      )}
                      
                      <button
                        onClick={() => {
                          logout();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2.5 font-bold border-t border-slate-100 mt-1 transition"
                      >
                        <span>{t('logout') || 'Logout'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-xl bg-agri-600 hover:bg-agri-700 active:bg-agri-800 text-white font-bold text-xs transition shadow-sm shrink-0 whitespace-nowrap select-none"
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>{t('navLogin') || 'Login'}</span>
              </button>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1.5 sm:p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition shrink-0"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Mobile & Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 animate-fadeIn shadow-lg max-h-[calc(100vh-80px)] overflow-y-auto">
          {/* All 8 Navigation items */}
          <div className="space-y-1">
            {allNavItems.map((item) => {
              const active = isItemActive(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'text-agri-700 bg-agri-50 border border-agri-200 font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <item.icon className={`w-4 h-4 shrink-0 ${active ? 'text-agri-600' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.highlight && (
                    <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-agri-100 text-agri-800 shrink-0">
                      AI Doctor
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          
          {/* Mobile User Profile / Auth Actions */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <>
                <div className="flex items-center gap-3 px-3.5 py-2 bg-slate-50 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-agri-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {user.name ? user.name.trim()[0].toUpperCase() : '👤'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{user.name || 'Farmer'}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user.mobile || user.email}</p>
                  </div>
                  <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                    Verified
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleNavClick('profile')}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200"
                  >
                    <User className="w-3.5 h-3.5 text-agri-600" />
                    <span>My Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200"
                  >
                    <span>{t('logout') || 'Logout'}</span>
                  </button>
                </div>

                {user && (user.role === 'admin' || user.isAdmin) && (
                  <button
                    onClick={() => handleNavClick('admin')}
                    className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-700" />
                    <span>Admin Control Console</span>
                  </button>
                )}
              </>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-agri-600 text-white shadow-sm hover:bg-agri-700"
              >
                <User className="w-4 h-4" />
                <span>{t('navLogin') || 'Login / Sign Up'}</span>
              </button>
            )}

            {/* Helpline quick dial in mobile drawer */}
            <div className="pt-2">
              <a
                href="tel:18001801551"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200/80 text-xs font-semibold"
              >
                <span className="flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Kisan Call Centre</span>
                </span>
                <span className="font-bold text-emerald-700">1800-180-1551</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
