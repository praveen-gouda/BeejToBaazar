import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, supportedLanguages, getTranslation, getLocalizedDisease } from '../translations';
import { getCurrentUser } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const getTabFromPath = () => {
    const raw = window.location.pathname.replace(/^\/+|\/+$/g, '');
    const validTabs = [
      'home', 'scanner', 'land-soil', 'land-soil-intelligence', 'soil', 'soil-health', 'drainage', 'smart-drainage',
      'mandi', 'marketplace', 'weather', 
      'knowledge', 'videos', 'products', 'profile', 'auth', 'admin',
      'privacy-policy', 'terms-of-service', 'ai-safety-policy'
    ];
    if (validTabs.includes(raw)) return raw;
    return 'home';
  };

  // Active Tab State with URL synchronization
  const [activeTab, setActiveTabState] = useState(getTabFromPath);

  const setActiveTab = (tab, pushHistory = true) => {
    setActiveTabState(tab);
    if (pushHistory) {
      const targetPath = tab === 'home' ? '/' : `/${tab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab }, '', targetPath);
      }
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setActiveTabState(getTabFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Language State
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('beej_lang') || 'en';
  });

  // User Auth State - null when not logged in
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('beej_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Cart State
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('beej_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Active Diagnosis result state (for 1-click navigation between scanner & store)
  const [activeDiagnosis, setActiveDiagnosis] = useState(null);

  // Toast Notification state
  const [toast, setToast] = useState(null);

  // Active Video Modal State
  const [activeVideo, setActiveVideo] = useState(null);

  // Active Product Modal State
  const [activeProduct, setActiveProduct] = useState(null);

  useEffect(() => {
    localStorage.setItem('beej_lang', language);
  }, [language]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('beej_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('beej_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('beej_cart', JSON.stringify(cart));
  }, [cart]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const login = (userData, token) => {
    setUser(userData);
    if (token) {
      localStorage.setItem('beej_auth_token', token);
    }
    showToast(`Namaste, ${userData.name}! Login successful.`, 'success');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('beej_auth_token');
    localStorage.removeItem('beej_user');
    showToast('Logged out successfully.', 'info');
    setActiveTab('home');
  };

  const addToCart = (product, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
    showToast(`Added ${product.name} to Kisan Cart!`, 'success');
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
    showToast('Item removed from cart.', 'info');
  };

  // Cart Drawer Visibility State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Cart Quantity Helper
  const updateQuantity = (productId, delta) => {
    setCart(prev => {
      let removedName = null;
      const updated = prev
        .map(item => {
          if (item.id === productId) {
            const currentQty = Number(item.quantity) || 1;
            const newQty = currentQty + delta;
            if (newQty <= 0) {
              removedName = item.name;
              return null;
            }
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter(Boolean);

      if (removedName) {
        showToast(`Removed ${removedName} from cart.`, 'info');
      }
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Translation helper with nested key and parameter support
  const t = (key, params = {}) => {
    return getTranslation(key, language, params);
  };

  const getDiseaseInfo = (diseaseId) => {
    return getLocalizedDisease(diseaseId, language);
  };

  return (
    <AuthContext.Provider
      value={{
        activeTab,
        setActiveTab,
        language,
        setLanguage,
        supportedLanguages,
        t,
        getDiseaseInfo,
        user,
        setUser,
        login,
        logout,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartItemCount,
        isCartOpen,
        setIsCartOpen,
        openCart,
        closeCart,
        activeDiagnosis,
        setActiveDiagnosis,
        activeVideo,
        setActiveVideo,
        activeProduct,
        setActiveProduct,
        toast,
        showToast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
