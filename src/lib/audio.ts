class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = localStorage.getItem('draft_sound_muted') === '1';
      } catch {
        this.muted = false;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem('draft_sound_muted', mute ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', gainPeak = 0.08, delay = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.tone(520, 0.06, 'triangle', 0.045);
  }

  public playPick(): void {
    this.tone(440, 0.1, 'triangle', 0.07, 0);
    this.tone(660, 0.16, 'sine', 0.08, 0.06);
  }

  public playCard(): void {
    this.tone(320, 0.09, 'sawtooth', 0.04, 0);
    this.tone(540, 0.14, 'triangle', 0.065, 0.05);
    this.tone(780, 0.18, 'sine', 0.06, 0.1);
  }

  public playTrap(): void {
    this.tone(240, 0.18, 'sawtooth', 0.07, 0);
    this.tone(175, 0.28, 'square', 0.055, 0.08);
  }

  public playWarning(): void {
    this.tone(680, 0.07, 'sine', 0.045, 0);
  }

  public playWhistle(): void {
    this.tone(2450, 0.18, 'sine', 0.04, 0);
    this.tone(2620, 0.22, 'sine', 0.038, 0.06);
  }

  public playGoal(): void {
    this.tone(523.25, 0.16, 'triangle', 0.08, 0);
    this.tone(659.25, 0.18, 'triangle', 0.085, 0.09);
    this.tone(783.99, 0.22, 'triangle', 0.09, 0.18);
    this.tone(1046.5, 0.38, 'sine', 0.09, 0.27);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.55 : 0.18, 'triangle', 0.085, idx * 0.09);
    });
  }
}

export const sound = new SoundEngine();
