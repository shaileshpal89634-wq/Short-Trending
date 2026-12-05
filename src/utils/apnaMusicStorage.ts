import { MusicTrack } from '../types';

const STORAGE_KEY = 'trending_short_apna_music_v1';

export const INITIAL_APNA_MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'apna_track_1',
    title: 'Desi Folk Extended Melodies (5 Min Track)',
    artist: 'Apna Music Studio ft. Desi Vibes',
    duration: '5:20',
    durationSec: 320,
    category: 'Apna Music',
    subCategory: 'Desi Folk',
    language: 'Hindi / Bhojpuri',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=240&auto=format&fit=crop&q=80',
    audioSynthPattern: [440, 523.25, 659.25, 783.99, 880, 659.25, 523.25, 440],
    reelsCount: '14.8K',
    bpm: 98,
    isTrending: true,
    isHot: true,
    isCustomUpload: true,
    isOriginalSound: true,
    recordedBy: '@trending_creator',
    createdAt: '2026-09-20',
  },
  {
    id: 'apna_track_2',
    title: 'Bhojpuri Birha & Lokgeet Dhamaka (8 Min)',
    artist: 'Pawan Star & Desi Mandali',
    duration: '8:10',
    durationSec: 490,
    category: 'Apna Music',
    subCategory: 'Birha & Lokgeet',
    language: 'Bhojpuri',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=240&auto=format&fit=crop&q=80',
    audioSynthPattern: [587.33, 659.25, 783.99, 880, 987.77, 880, 783.99, 587.33],
    reelsCount: '28.4K',
    bpm: 128,
    isTrending: true,
    isHot: true,
    isCustomUpload: true,
    isOriginalSound: true,
    recordedBy: '@bhojpuri_king',
    createdAt: '2026-09-22',
  },
  {
    id: 'apna_track_3',
    title: 'Desi Shayari & Dialogue Beat (Original Sound)',
    artist: 'Kavi Desi & Beats Lab',
    duration: '0:48',
    durationSec: 48,
    category: 'Apna Music',
    subCategory: 'Shayari & Dialogue',
    language: 'Hindi',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=240&auto=format&fit=crop&q=80',
    audioSynthPattern: [392, 440, 493.88, 523.25, 587.33, 523.25, 440, 392],
    reelsCount: '65.2K',
    bpm: 86,
    isTrending: true,
    isHot: true,
    isCustomUpload: true,
    isOriginalSound: true,
    recordedBy: '@trending_creator',
    createdAt: '2026-09-24',
  },
  {
    id: 'apna_track_4',
    title: 'Sufi Raga Acoustic Dholak x Flute (3.5 Min)',
    artist: 'Soul of Banaras Original',
    duration: '3:35',
    durationSec: 215,
    category: 'Apna Music',
    subCategory: 'Classical Fusion',
    language: 'Instrumental',
    coverUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=240&auto=format&fit=crop&q=80',
    audioSynthPattern: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25],
    reelsCount: '9.3K',
    bpm: 104,
    isCustomUpload: true,
    isOriginalSound: true,
    recordedBy: '@banaras_flute',
    createdAt: '2026-09-25',
  },
];

export function getStoredApnaMusicTracks(): MusicTrack[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_APNA_MUSIC_TRACKS));
      return INITIAL_APNA_MUSIC_TRACKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_APNA_MUSIC_TRACKS;
  } catch (err) {
    console.error('Failed to load apna music tracks:', err);
    return INITIAL_APNA_MUSIC_TRACKS;
  }
}

export function saveApnaMusicTrack(track: MusicTrack): MusicTrack[] {
  try {
    const current = getStoredApnaMusicTracks();
    // remove if exists
    const filtered = current.filter((t) => t.id !== track.id);
    const updated = [track, ...filtered];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('trending_apna_music_changed', { detail: updated }));
    return updated;
  } catch (err) {
    console.error('Failed to save apna music track:', err);
    return getStoredApnaMusicTracks();
  }
}

export function deleteApnaMusicTrack(trackId: string): MusicTrack[] {
  try {
    const current = getStoredApnaMusicTracks();
    const updated = current.filter((t) => t.id !== trackId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('trending_apna_music_changed', { detail: updated }));
    return updated;
  } catch (err) {
    console.error('Failed to delete apna music track:', err);
    return getStoredApnaMusicTracks();
  }
}
