// Shared Media Format Detection, IndexedDB Media Persistence, WAV Synth Generator, and Audio-Video Synchronization
// Ensures every uploaded video plays its complete original audio automatically in any language (Bhojpuri, Hindi, English, etc.)
// with optional separate background music synchronized frame-accurately.

export const ANDROID_VIDEO_ACCEPT =
  'video/*,.mp4,.mov,.webm,.mkv,.3gp,.3gpp,.m4v,.avi,.ts,.flv,video/mp4,video/quicktime,video/webm,video/x-matroska,video/3gpp,video/x-m4v';

export const ANDROID_AUDIO_ACCEPT =
  'audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac,.amr,.3ga,.wma,.webm,audio/mpeg,audio/mp4,audio/aac,audio/wav,audio/ogg,audio/opus,audio/flac,audio/amr';

export const ANDROID_MEDIA_ACCEPT = `${ANDROID_VIDEO_ACCEPT},image/*,.jpg,.jpeg,.png,.webp,.heic,.heif`;

export const AUDIO_LANGUAGES = [
  'Auto / All Languages',
  'Bhojpuri',
  'Hindi',
  'English',
  'Punjabi',
  'Haryanvi',
  'Marathi',
  'Tamil / Telugu / South',
  'Bengali / Regional',
];

const VIDEO_EXT_REGEX = /\.(mp4|mov|webm|mkv|3gp|3gpp|m4v|avi|ts|flv|mpeg|mpg)$/i;
const AUDIO_EXT_REGEX = /\.(mp3|m4a|aac|wav|ogg|opus|flac|amr|3ga|wma)$/i;
const IMAGE_EXT_REGEX = /\.(jpg|jpeg|png|gif|webp|heic|heif|bmp|svg)$/i;

export function isVideoFile(file: File | null | undefined): boolean {
  if (!file) return false;
  if (file.type && file.type.startsWith('video/')) return true;
  return VIDEO_EXT_REGEX.test(file.name);
}

export function isAudioFile(file: File | null | undefined): boolean {
  if (!file) return false;
  if (file.type && file.type.startsWith('audio/')) return true;
  return AUDIO_EXT_REGEX.test(file.name);
}

export function isImageFile(file: File | null | undefined): boolean {
  if (!file) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  return IMAGE_EXT_REGEX.test(file.name);
}

export function isVideoUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('blob:') || url.startsWith('data:video/')) return true;
  return !IMAGE_EXT_REGEX.test(url.split('?')[0]);
}

// =========================================================================
// IndexedDB Blob Persistence for Uploaded Videos & Optional Background Audio
// =========================================================================
const DB_NAME = 'trending_shorts_media_db';
const STORE_NAME = 'media_blobs';
const DB_VERSION = 1;

function openMediaDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveMediaBlob(mediaId: string, blob: Blob): Promise<boolean> {
  const db = await openMediaDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(blob, mediaId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function loadMediaBlobUrl(mediaId: string): Promise<string | null> {
  const db = await openMediaDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(mediaId);
      req.onsuccess = () => {
        const blob = req.result as Blob | undefined;
        if (blob && blob instanceof Blob) {
          resolve(URL.createObjectURL(blob));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

// =========================================================================
// In-Memory WAV Generator for Curated Synth Tracks (so <audio> can sync/seek/volume-mix cleanly)
// =========================================================================
const synthWavCache = new Map<string, string>();

export function synthPatternToWavUrl(pattern?: number[]): string | null {
  if (!pattern || pattern.length === 0 || typeof URL === 'undefined' || typeof Blob === 'undefined') {
    return null;
  }
  const key = pattern.join(',');
  const existing = synthWavCache.get(key);
  if (existing) return existing;

  const sampleRate = 22050;
  const noteDurSec = 0.28;
  const totalNotes = Math.max(pattern.length, 8);
  const totalSamples = Math.floor(sampleRate * noteDurSec * totalNotes);
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // WAV PCM Header (16-bit mono)
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  const samplesPerNote = Math.floor(sampleRate * noteDurSec);
  for (let i = 0; i < totalSamples; i++) {
    const noteIdx = Math.floor(i / samplesPerNote) % pattern.length;
    const freq = pattern[noteIdx] || 440;
    const posInNote = (i % samplesPerNote) / samplesPerNote;
    // Smooth attack & decay envelope to avoid clicks
    const env =
      posInNote < 0.08
        ? posInNote / 0.08
        : Math.max(0, 1 - (posInNote - 0.08) / 0.92);
    const t = i / sampleRate;
    const sample =
      (0.55 * Math.sin(2 * Math.PI * freq * t) +
        0.25 * Math.sin(2 * Math.PI * (freq * 0.5) * t)) *
      env *
      0.35;
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, Math.floor(clamped * 32767), true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  synthWavCache.set(key, url);
  return url;
}

// =========================================================================
// Audio & Video Synchronization Helper
// =========================================================================
export interface AudioVideoSyncOptions {
  backgroundVolume?: number;
  isMuted?: boolean;
  driftThresholdSec?: number;
}

export function attachAudioVideoSync(
  videoEl: HTMLVideoElement,
  audioEl: HTMLAudioElement,
  options: AudioVideoSyncOptions = {}
): () => void {
  const driftThreshold = options.driftThresholdSec ?? 0.25;

  const getExpectedAudioTime = () => {
    const dur = audioEl.duration;
    if (!dur || !Number.isFinite(dur) || dur <= 0) return videoEl.currentTime;
    return videoEl.currentTime % dur;
  };

  const syncTime = (force = false) => {
    if (audioEl.readyState < 1) return;
    const expected = getExpectedAudioTime();
    if (force || Math.abs(audioEl.currentTime - expected) > driftThreshold) {
      try {
        audioEl.currentTime = expected;
      } catch {
        // Ignore seek errors before metadata loads
      }
    }
  };

  const syncPlay = () => {
    audioEl.playbackRate = videoEl.playbackRate || 1;
    syncTime(true);
    if (!audioEl.paused) return;
    audioEl.play().catch(() => {});
  };

  const syncPause = () => {
    if (!audioEl.paused) {
      audioEl.pause();
    }
  };

  const syncRate = () => {
    audioEl.playbackRate = videoEl.playbackRate || 1;
  };

  const syncSeek = () => {
    syncTime(true);
  };

  const syncTick = () => {
    if (videoEl.paused) {
      syncPause();
      return;
    }
    if (audioEl.paused) {
      syncPlay();
    } else {
      syncTime(false);
    }
  };

  const handleAudioReady = () => {
    syncRate();
    syncTime(true);
    if (!videoEl.paused) {
      audioEl.play().catch(() => {});
    }
  };

  audioEl.loop = true;
  if (typeof options.backgroundVolume === 'number') {
    audioEl.volume = Math.max(0, Math.min(1, options.backgroundVolume));
  }
  if (typeof options.isMuted === 'boolean') {
    audioEl.muted = options.isMuted;
  }

  videoEl.addEventListener('play', syncPlay);
  videoEl.addEventListener('playing', syncPlay);
  videoEl.addEventListener('pause', syncPause);
  videoEl.addEventListener('waiting', syncPause);
  videoEl.addEventListener('seeked', syncSeek);
  videoEl.addEventListener('ratechange', syncRate);
  videoEl.addEventListener('timeupdate', syncTick);
  videoEl.addEventListener('ended', syncPause);
  audioEl.addEventListener('loadedmetadata', handleAudioReady);

  // Initial sync if video is already playing
  if (!videoEl.paused) {
    syncPlay();
  }

  return () => {
    videoEl.removeEventListener('play', syncPlay);
    videoEl.removeEventListener('playing', syncPlay);
    videoEl.removeEventListener('pause', syncPause);
    videoEl.removeEventListener('waiting', syncPause);
    videoEl.removeEventListener('seeked', syncSeek);
    videoEl.removeEventListener('ratechange', syncRate);
    videoEl.removeEventListener('timeupdate', syncTick);
    videoEl.removeEventListener('ended', syncPause);
    audioEl.removeEventListener('loadedmetadata', handleAudioReady);
    try {
      audioEl.pause();
    } catch {
      // Ignore cleanup errors
    }
  };
}
