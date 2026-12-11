import { Capacitor } from '@capacitor/core';

const DEFAULT_PRODUCTION_API_ORIGIN =
  'https://ais-pre-6vv6gtiponhreqm2ru2ztr-376602051940.asia-southeast1.run.app';

export function getApiBaseUrl(): string {
  const env = (import.meta as unknown as { env?: { VITE_API_BASE_URL?: string } }).env;
  const configured = (env?.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (Capacitor.isNativePlatform()) {
    return configured || DEFAULT_PRODUCTION_API_ORIGIN;
  }
  return configured;
}

export function resolveAppUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return pathOrUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (pathOrUrl.startsWith('/api/')) {
    const base = getApiBaseUrl();
    return base ? `${base}${pathOrUrl}` : pathOrUrl;
  }
  return pathOrUrl;
}

let interceptorInstalled = false;

/**
 * Ensures relative `/api/*` calls inside native Capacitor Android/iOS shells
 * route transparently to the live HTTPS backend server without altering web calls.
 */
export function installNativeApiFetchInterceptor(): void {
  if (interceptorInstalled || typeof window === 'undefined' || !Capacitor.isNativePlatform()) {
    return;
  }
  interceptorInstalled = true;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === 'string' && input.startsWith('/api/')) {
      return originalFetch(resolveAppUrl(input), init);
    }
    if (input instanceof Request) {
      try {
        const url = new URL(input.url);
        if (url.origin === window.location.origin && url.pathname.startsWith('/api/')) {
          const rewritten = new Request(resolveAppUrl(url.pathname + url.search), input);
          return originalFetch(rewritten, init);
        }
      } catch {
        // fallback to original
      }
    }
    return originalFetch(input, init);
  };
}
