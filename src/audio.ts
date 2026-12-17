// Lightweight Web Audio API sound effects & bouncy farm BGM

class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private bgmEnabled = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  constructor() {
    try {
      const saved = localStorage.getItem('sheep_audio_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.sfxEnabled = parsed.sfx ?? true;
        this.bgmEnabled = parsed.bgm ?? false;
      }
    } catch {
      // Ignore storage errors
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private savePrefs() {
    try {
      localStorage.setItem(
        'sheep_audio_v1',
        JSON.stringify({ sfx: this.sfxEnabled, bgm: this.bgmEnabled })
      );
    } catch {
      // Ignore storage errors
    }
  }

  isSfxEnabled() {
    return this.sfxEnabled;
  }

  isBgmEnabled() {
    return this.bgmEnabled;
  }

  toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    this.savePrefs();
    if (this.sfxEnabled) this.playTap();
    return this.sfxEnabled;
  }

  toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    this.savePrefs();
    if (this.bgmEnabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
    return this.bgmEnabled;
  }

  unlockAndMaybeStartBgm() {
    this.ensureContext();
    if (this.bgmEnabled && this.bgmTimer === null) {
      this.startBgm();
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delay = 0
  ) {
    const ctx = this.ensureContext();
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

  playTap() {
    if (!this.sfxEnabled) return;
    this.tone(520, 0.08, 'sine', 0.14, 0);
    this.tone(740, 0.06, 'triangle', 0.08, 0.02);
  }

  playBlocked() {
    if (!this.sfxEnabled) return;
    this.tone(180, 0.07, 'square', 0.05, 0);
  }

  playMatch() {
    if (!this.sfxEnabled) return;
    this.tone(523.25, 0.12, 'triangle', 0.15, 0);
    this.tone(659.25, 0.12, 'triangle', 0.15, 0.06);
    this.tone(783.99, 0.18, 'triangle', 0.18, 0.12);
    this.tone(1046.5, 0.22, 'sine', 0.14, 0.18);
  }

  playPowerup() {
    if (!this.sfxEnabled) return;
    this.tone(440, 0.09, 'sine', 0.12, 0);
    this.tone(587.33, 0.09, 'sine', 0.12, 0.05);
    this.tone(880, 0.16, 'triangle', 0.15, 0.1);
  }

  playWin() {
    if (!this.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.16, delays[i]));
  }

  playLose() {
    if (!this.sfxEnabled) return;
    this.tone(392, 0.18, 'sawtooth', 0.08, 0);
    this.tone(349.23, 0.18, 'sawtooth', 0.08, 0.16);
    this.tone(293.66, 0.32, 'sawtooth', 0.09, 0.32);
  }

  private startBgm() {
    if (this.bgmTimer !== null) return;
    // Cheerful bouncy pentatonic loop inspired by casual farm puzzle games
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      587.33, 659.25, 523.25, 392.0,
      440.0, 523.25, 659.25, 587.33,
      523.25, 0, 392.0, 0,
    ];
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled) return;
      const note = melody[this.bgmStep % melody.length];
      this.bgmStep++;
      if (note > 0) {
        this.tone(note, 0.18, 'triangle', 0.045, 0);
      }
    }, 260);
  }

  private stopBgm() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new SoundManager();
