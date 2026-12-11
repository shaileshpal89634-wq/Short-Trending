import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import App from './App.tsx';
import './index.css';
import { installNativeApiFetchInterceptor } from './utils/apiConfig';
import { initializeAdMob } from './services/adMobService';

// Route relative `/api/*` calls to live backend when running inside Capacitor Android/iOS
installNativeApiFetchInterceptor();

// Configure native Android StatusBar, SplashScreen & AdMob SDK smoothly
if (Capacitor.isNativePlatform()) {
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: '#07030e' }).catch(() => {});
  SplashScreen.hide().catch(() => {});
  initializeAdMob().catch(() => {});
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Register Service Worker for Web PWA installability & automatic online updates
if (!Capacitor.isNativePlatform() && 'serviceWorker' in navigator && process.env.NODE_ENV !== 'test') {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('Short Trending PWA Service Worker registered with scope:', reg.scope);
        reg.update().catch(() => {});
        setInterval(() => {
          reg.update().catch(() => {});
        }, 5 * 60 * 1000);
      })
      .catch((err) => {
        console.warn('Short Trending PWA Service Worker registration skipped:', err);
      });
  });
}
