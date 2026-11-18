import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';

/**
 * Initializes native Android Capacitor behaviors:
 * 1. Hardware Back Button navigation handling
 * 2. Status Bar appearance (BeejToBaazar theme)
 */
export function useCapacitorNativeApp({
  activeTab,
  setActiveTab,
  isCartOpen,
  closeCart,
  showToast,
}) {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    // 1. Status Bar Styling
    try {
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#15803d' }).catch(() => {});
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    } catch (err) {
      console.warn('[Capacitor] StatusBar styling warning:', err);
    }

    // 2. Hardware Android Back Button Navigation
    let lastBackPressTime = 0;

    const backListenerHandlePromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      // Step A: If Cart Drawer is open, close it
      if (isCartOpen) {
        closeCart?.();
        return;
      }

      // Step B: If any open modal or video player exists in DOM, close it
      const modalClose = document.querySelector('[data-modal-close], [aria-label="Close modal"], [aria-label="Close dialog"]');
      if (modalClose) {
        modalClose.click();
        return;
      }

      // Step C: If user is on a sub-tab (not home), navigate back to Home
      if (activeTab && activeTab !== 'home') {
        setActiveTab?.('home');
        return;
      }

      // Step D: If browser history exists and not on home
      if (canGoBack && window.history.length > 1) {
        window.history.back();
        return;
      }

      // Step E: Double back-press within 2 seconds to exit app
      const now = Date.now();
      if (now - lastBackPressTime < 2000) {
        CapApp.exitApp();
      } else {
        lastBackPressTime = now;
        if (showToast) {
          showToast('Press back again to exit BeejToBaazar', 'info');
        }
      }
    });

    return () => {
      backListenerHandlePromise.then((handle) => handle.remove()).catch(() => {});
    };
  }, [activeTab, setActiveTab, isCartOpen, closeCart, showToast]);
}
