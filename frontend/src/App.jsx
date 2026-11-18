import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import MobileNav from './components/layout/MobileNav';
import Footer from './components/layout/Footer';
import Toast from './components/common/Toast';
import VideoModal from './components/common/VideoModal';
import CartDrawer from './components/common/CartDrawer';
import KrishiAssistant from './components/common/KrishiAssistant';

import LandingPage from './pages/LandingPage';
import ScannerPage from './pages/ScannerPage';
import MandiPage from './pages/MandiPage';
import MarketplacePage from './pages/MarketplacePage';
import WeatherPage from './pages/WeatherPage';
import KnowledgePage from './pages/KnowledgePage';
import VideosPage from './pages/VideosPage';
import ProductsPage from './pages/ProductsPage';
import ProfilePage from './pages/ProfilePage';
import AuthPage from './pages/AuthPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import AiSafetyPolicyPage from './pages/AiSafetyPolicyPage';
import AdminPage from './pages/AdminPage';
import SoilHealthPage from './pages/SoilHealthPage';
import DrainagePage from './pages/DrainagePage';
import LandSoilPage from './pages/LandSoilPage';
import { useCapacitorNativeApp } from './utils/capacitorApp';

export default function App() {
  const { activeTab, setActiveTab, isCartOpen, openCart, closeCart, showToast } = useAuth();

  // Native Android Capacitor navigation and status bar handling
  useCapacitorNativeApp({
    activeTab,
    setActiveTab,
    isCartOpen,
    closeCart,
    showToast,
  });

  const renderActivePage = () => {
    switch (activeTab) {
      case 'home':
        return <LandingPage />;
      case 'scanner':
        return <ScannerPage />;
      case 'land-soil':
      case 'land-soil-intelligence':
        return <LandSoilPage defaultSubTab="soil" />;
      case 'soil':
      case 'soil-health':
        return <LandSoilPage defaultSubTab="soil" />;
      case 'drainage':
      case 'smart-drainage':
        return <LandSoilPage defaultSubTab="drainage" />;
      case 'mandi':
        return <MandiPage />;
      case 'marketplace':
        return <MarketplacePage />;
      case 'weather':
        return <WeatherPage />;
      case 'knowledge':
        return <KnowledgePage />;
      case 'videos':
        return <VideosPage />;
      case 'products':
        return <ProductsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'auth':
        return <AuthPage />;
      case 'privacy-policy':
        return <PrivacyPolicyPage />;
      case 'terms-of-service':
        return <TermsOfServicePage />;
      case 'ai-safety-policy':
        return <AiSafetyPolicyPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-agri-200 selection:text-agri-950 font-sans">
      {/* Toast Alert Engine */}
      <Toast />

      {/* Video Masterclass Player Modal */}
      <VideoModal />

      {/* Kisan Agri-Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />

      {/* Top Navigation Header */}
      <Navbar onOpenCart={openCart} />

      {/* Main Page Body */}
      <main className="flex-1">
        {renderActivePage()}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <MobileNav />

      {/* Multilingual AI Krishi Assistant */}
      <KrishiAssistant isCartOpen={isCartOpen} />

      {/* Main Footer */}
      <Footer />
    </div>
  );
}
