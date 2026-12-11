import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating,
} from '@capacitor-community/admob';

export interface AdMobConfig {
  publisherId: string;
  appId: string;
  appOpenUnitId: string;
  bannerUnitId: string;
  interstitialUnitId: string;
  nativeUnitId: string;
  rewardedUnitId: string;
  rewardedInterstitialUnitId: string;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

export const ADMOB_CONFIG: AdMobConfig = {
  publisherId: env.VITE_ADSENSE_CLIENT_ID || 'ca-pub-3337827706566387',
  appId: env.VITE_ADMOB_APP_ID || 'ca-app-pub-3337827706566387~1123759727',
  appOpenUnitId: env.VITE_ADMOB_APP_OPEN_ID || 'ca-app-pub-3337827706566387/7072597119',
  bannerUnitId: env.VITE_ADMOB_BANNER_ID || 'ca-app-pub-3337827706566387/5101039892',
  interstitialUnitId: env.VITE_ADMOB_INTERSTITIAL_ID || 'ca-app-pub-3337827706566387/5338723948',
  nativeUnitId: env.VITE_ADMOB_NATIVE_ID || 'ca-app-pub-3337827706566387/4105146280',
  rewardedUnitId: env.VITE_ADMOB_REWARDED_ID || 'ca-app-pub-3337827706566387/2844422541',
  rewardedInterstitialUnitId:
    env.VITE_ADMOB_REWARDED_INTERSTITIAL_ID || 'ca-app-pub-3337827706566387/6222549875',
};

let initialized = false;
let initializingPromise: Promise<boolean> | null = null;
let bannerVisible = false;
let lastInterstitialShownAt = 0;

const INTERSTITIAL_COOLDOWN_MS = 90_000;

export function isNativeAdMobAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

export async function initializeAdMob(): Promise<boolean> {
  if (!isNativeAdMobAvailable()) return false;
  if (initialized) return true;
  if (initializingPromise) return initializingPromise;

  initializingPromise = (async () => {
    try {
      await AdMob.initialize({
        initializeForTesting: false,
        maxAdContentRating: MaxAdContentRating.ParentalGuidance,
      });
      initialized = true;
      return true;
    } catch (err) {
      console.warn('AdMob initialization skipped:', err);
      return false;
    } finally {
      initializingPromise = null;
    }
  })();

  return initializingPromise;
}

export async function showBannerAd(): Promise<boolean> {
  if (!isNativeAdMobAvailable()) return false;
  const ready = await initializeAdMob();
  if (!ready) return false;

  try {
    if (bannerVisible) {
      await AdMob.resumeBanner();
      return true;
    }
    await AdMob.showBanner({
      adId: ADMOB_CONFIG.bannerUnitId,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 68,
      isTesting: false,
    });
    bannerVisible = true;
    return true;
  } catch (err) {
    console.warn('AdMob showBanner failed:', err);
    return false;
  }
}

export async function hideBannerAd(): Promise<void> {
  if (!isNativeAdMobAvailable() || !bannerVisible) return;
  try {
    await AdMob.hideBanner();
  } catch {
    // Ignore hide errors if banner not mounted
  }
}

export async function removeBannerAd(): Promise<void> {
  if (!isNativeAdMobAvailable() || !bannerVisible) return;
  try {
    await AdMob.removeBanner();
    bannerVisible = false;
  } catch {
    // Ignore remove errors
  }
}

export async function showInterstitialAd(force = false): Promise<boolean> {
  if (!isNativeAdMobAvailable()) return false;
  const now = Date.now();
  if (!force && now - lastInterstitialShownAt < INTERSTITIAL_COOLDOWN_MS) {
    return false;
  }

  const ready = await initializeAdMob();
  if (!ready) return false;

  try {
    await AdMob.prepareInterstitial({
      adId: ADMOB_CONFIG.interstitialUnitId,
      immersiveMode: true,
      isTesting: false,
    });
    await AdMob.showInterstitial();
    lastInterstitialShownAt = Date.now();
    return true;
  } catch (err) {
    console.warn('AdMob Interstitial failed:', err);
    return false;
  }
}

export async function showRewardedAd(): Promise<{ rewarded: boolean; amount: number; type: string }> {
  if (!isNativeAdMobAvailable()) {
    return { rewarded: false, amount: 0, type: '' };
  }
  const ready = await initializeAdMob();
  if (!ready) {
    return { rewarded: false, amount: 0, type: '' };
  }

  try {
    await AdMob.prepareRewardVideoAd({
      adId: ADMOB_CONFIG.rewardedUnitId,
      immersiveMode: true,
      isTesting: false,
    });
    const reward = await AdMob.showRewardVideoAd();
    return {
      rewarded: Boolean(reward && reward.amount > 0),
      amount: reward?.amount || 0,
      type: reward?.type || 'coins',
    };
  } catch (err) {
    console.warn('AdMob Rewarded failed:', err);
    return { rewarded: false, amount: 0, type: '' };
  }
}

export async function showRewardedInterstitialAd(): Promise<{
  rewarded: boolean;
  amount: number;
  type: string;
}> {
  if (!isNativeAdMobAvailable()) {
    return { rewarded: false, amount: 0, type: '' };
  }
  const ready = await initializeAdMob();
  if (!ready) {
    return { rewarded: false, amount: 0, type: '' };
  }

  try {
    await AdMob.prepareRewardInterstitialAd({
      adId: ADMOB_CONFIG.rewardedInterstitialUnitId,
      immersiveMode: true,
      isTesting: false,
    });
    const reward = await AdMob.showRewardInterstitialAd();
    return {
      rewarded: Boolean(reward && reward.amount > 0),
      amount: reward?.amount || 0,
      type: reward?.type || 'coins',
    };
  } catch (err) {
    console.warn('AdMob Rewarded Interstitial failed:', err);
    return { rewarded: false, amount: 0, type: '' };
  }
}
