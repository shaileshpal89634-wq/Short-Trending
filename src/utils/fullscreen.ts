export async function enterMobileFullscreen(target?: HTMLElement | null): Promise<void> {
  if (typeof document === 'undefined') return;
  const el = (target || document.documentElement) as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
    msRequestFullscreen?: () => Promise<void> | void;
  };
  try {
    if (!document.fullscreenElement) {
      if (typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
      } else if (typeof el.webkitRequestFullscreen === 'function') {
        await el.webkitRequestFullscreen();
      } else if (typeof el.msRequestFullscreen === 'function') {
        await el.msRequestFullscreen();
      }
    }
  } catch {
    // Gracefully fall back to CSS 100dvh full-screen overlay when browser/iframe blocks native fullscreen
  }

  try {
    const orientation = (window.screen as any)?.orientation;
    if (orientation && typeof orientation.lock === 'function') {
      await orientation.lock('portrait').catch(() => {});
    }
  } catch {
    // Ignore orientation lock errors on desktop or unsupported browsers
  }
}

export async function exitMobileFullscreen(): Promise<void> {
  if (typeof document === 'undefined') return;
  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void> | void;
    webkitFullscreenElement?: Element | null;
  };
  try {
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      if (typeof doc.exitFullscreen === 'function') {
        await doc.exitFullscreen();
      } else if (typeof doc.webkitExitFullscreen === 'function') {
        await doc.webkitExitFullscreen();
      }
    }
  } catch {
    // Ignore exit errors
  }

  try {
    const orientation = (window.screen as any)?.orientation;
    if (orientation && typeof orientation.unlock === 'function') {
      orientation.unlock();
    }
  } catch {
    // Ignore
  }
}
