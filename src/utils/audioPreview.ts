// Web Audio Synthesizer for instant previewing song snippets without external audio file loading errors

export class SoundPreviewEngine {
  private ctx: AudioContext | null = null;
  private audioElement: HTMLAudioElement | null = null;
  private isPlaying: boolean = false;
  private activeId: string | null = null;
  private intervalTimer: any = null;
  private listeners: ((id: string | null, isPlaying: boolean) => void)[] = [];

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public subscribe(cb: (id: string | null, isPlaying: boolean) => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l(this.activeId, this.isPlaying));
  }

  public togglePlay(id: string, notesPattern?: number[], audioUrl?: string) {
    if (this.isPlaying && this.activeId === id) {
      this.stop();
      return;
    }
    this.play(id, notesPattern, audioUrl);
  }

  public play(id: string, notesPattern?: number[], audioUrl?: string) {
    this.stop();
    this.isPlaying = true;
    this.activeId = id;
    this.notify();

    // If real audio URL is provided (e.g. uploaded custom song of 5 to 8 mins)
    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        this.audioElement = audio;
        audio.play().catch((err) => {
          console.warn('Real audio playback blocked/failed, falling back to synth', err);
          this.playSynthesized(id, notesPattern);
        });
        audio.onended = () => {
          if (this.activeId === id) {
            this.stop();
          }
        };
        return;
      } catch (e) {
        console.warn('Error loading real audio:', e);
      }
    }

    this.playSynthesized(id, notesPattern);
  }

  private playSynthesized(id: string, notesPattern?: number[]) {
    try {
      const ctx = this.getContext();
      const defaultNotes = notesPattern && notesPattern.length > 0 
        ? notesPattern 
        : [440, 493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88];

      let noteIndex = 0;

      const playNote = () => {
        if (!this.isPlaying || this.activeId !== id) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        // Gentle warm harmonic timbre
        osc.type = noteIndex % 2 === 0 ? 'sine' : 'triangle';
        const freq = defaultNotes[noteIndex % defaultNotes.length];
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

        // Add sub-bass warmth
        const subOsc = ctx.createOscillator();
        const subGain = ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(freq / 2, ctx.currentTime);
        subGain.gain.setValueAtTime(0.001, ctx.currentTime);
        subGain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.05);
        subGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        subOsc.connect(subGain);
        subGain.connect(ctx.destination);

        osc.start(ctx.currentTime);
        subOsc.start(ctx.currentTime);

        osc.stop(ctx.currentTime + 0.38);
        subOsc.stop(ctx.currentTime + 0.38);

        noteIndex++;
      };

      // Play immediate first beat
      playNote();
      this.intervalTimer = setInterval(playNote, 280);

      // Auto-stop preview after 30 seconds for synth
      setTimeout(() => {
        if (this.activeId === id && this.isPlaying && !this.audioElement) {
          this.stop();
        }
      }, 30000);
    } catch (e) {
      console.warn('Audio preview playback error:', e);
      this.stop();
    }
  }

  public stop() {
    this.isPlaying = false;
    this.activeId = null;
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
    if (this.audioElement) {
      try {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
        this.audioElement = null;
      } catch {}
    }
    this.notify();
  }

  public getStatus() {
    return { isPlaying: this.isPlaying, activeId: this.activeId };
  }
}

export const audioPreviewEngine = new SoundPreviewEngine();
