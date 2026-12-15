import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { MusicConfig } from '../config/wedding-invitation.config';

interface ChordBar {
  readonly bassHz: number;
  readonly fifthHz: number;
  readonly notesHz: readonly number[];
}

// Poetic D-Major Canon / Lake Como romantic progression (~66 BPM, 8 bars = ~29s seamless loop)
const ROMANTIC_PRELUDE_BARS: readonly ChordBar[] = [
  // Dmaj7
  { bassHz: 73.42, fifthHz: 110.0, notesHz: [146.83, 220.0, 293.66, 369.99, 440.0, 554.37, 440.0, 369.99] },
  // A / C#
  { bassHz: 69.3, fifthHz: 110.0, notesHz: [138.59, 220.0, 329.63, 440.0, 554.37, 440.0, 329.63, 277.18] },
  // Bm7
  { bassHz: 61.74, fifthHz: 92.5, notesHz: [123.47, 185.0, 293.66, 369.99, 440.0, 493.88, 440.0, 369.99] },
  // F#m7
  { bassHz: 92.5, fifthHz: 138.59, notesHz: [185.0, 277.18, 329.63, 440.0, 554.37, 440.0, 369.99, 329.63] },
  // Gmaj7
  { bassHz: 98.0, fifthHz: 146.83, notesHz: [196.0, 293.66, 369.99, 493.88, 587.33, 493.88, 369.99, 293.66] },
  // D / F#
  { bassHz: 92.5, fifthHz: 146.83, notesHz: [185.0, 293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 293.66] },
  // Em9
  { bassHz: 82.41, fifthHz: 123.47, notesHz: [164.81, 246.94, 329.63, 392.0, 493.88, 369.99, 392.0, 329.63] },
  // A7sus4 -> A
  { bassHz: 110.0, fifthHz: 164.81, notesHz: [220.0, 329.63, 392.0, 587.33, 554.37, 440.0, 329.63, 277.18] },
];

const EIGHTH_NOTE_SEC = 0.455; // ~66 BPM gentle rubato tempo
const BAR_DURATION_SEC = EIGHTH_NOTE_SEC * 8;

@Injectable({ providedIn: 'root' })
export class WeddingMusicService {
  private readonly document = inject(DOCUMENT);

  readonly isPlaying = signal<boolean>(false);
  readonly userPaused = signal<boolean>(false);

  private activeConfig: MusicConfig | null = null;

  // External MP3 playback state
  private audioEl: HTMLAudioElement | null = null;
  private audioSrcLoaded: string | null = null;
  private fadeRafId: number | null = null;

  // Built-in felt-piano & cello Web Audio prelude state
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private nextBarTime = 0;
  private currentBarIndex = 0;

  isAvailable(config: MusicConfig | null | undefined): boolean {
    if (!config || !config.enabled) {
      return false;
    }
    return Boolean(config.src?.trim() || config.builtInPrelude);
  }

  /**
   * Starts the invitation music gracefully with a smooth fade-in upon tapping/unsealing
   * the wax seal (respects browser autoplay policy and any prior user mute/pause choice).
   */
  startOnSealOpen(config: MusicConfig | null | undefined, muted: boolean): void {
    if (!this.isAvailable(config) || muted || this.userPaused() || this.isPlaying()) {
      return;
    }
    this.activeConfig = config ?? null;
    void this.play(config!);
  }

  async toggle(config: MusicConfig): Promise<void> {
    if (!this.isAvailable(config)) {
      return;
    }
    this.activeConfig = config;

    if (this.isPlaying()) {
      this.userPaused.set(true);
      this.pause();
      return;
    }

    this.userPaused.set(false);
    await this.play(config);
  }

  pause(): void {
    this.cancelFade();
    this.stopAudioElement();
    this.stopPreludeEngine();
    this.isPlaying.set(false);
  }

  muteFromIntro(muted: boolean): void {
    if (muted) {
      this.userPaused.set(true);
      this.pause();
    } else {
      this.userPaused.set(false);
    }
  }

  private async play(config: MusicConfig): Promise<void> {
    const src = config.src?.trim();
    if (src) {
      const started = await this.playAudioElement(src);
      if (started) {
        return;
      }
    }

    if (config.builtInPrelude) {
      this.startPreludeEngine();
    }
  }

  private async playAudioElement(src: string): Promise<boolean> {
    try {
      if (!this.audioEl || this.audioSrcLoaded !== src) {
        this.stopAudioElement();
        const audio = this.document.createElement('audio');
        audio.src = src;
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0;
        audio.addEventListener('ended', () => this.isPlaying.set(false));
        audio.addEventListener('error', () => this.isPlaying.set(false));
        this.audioEl = audio;
        this.audioSrcLoaded = src;
      }

      this.audioEl.volume = 0;
      await this.audioEl.play();
      if (this.userPaused()) {
        this.audioEl.pause();
        this.isPlaying.set(false);
        return false;
      }
      this.isPlaying.set(true);
      this.fadeAudioElementVolume(0.8, 800);
      return true;
    } catch {
      this.isPlaying.set(false);
      return false;
    }
  }

  private fadeAudioElementVolume(targetVolume: number, durationMs: number): void {
    this.cancelFade();
    const win = this.document.defaultView;
    const audio = this.audioEl;
    if (!win || !audio) {
      return;
    }

    const startTime = win.performance.now();
    const step = (now: number) => {
      if (!this.audioEl || !this.isPlaying()) {
        this.fadeRafId = null;
        return;
      }
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Ease-out curve for gentle, natural volume swell
      const eased = 1 - Math.pow(1 - progress, 2);
      this.audioEl.volume = Math.min(1, Math.max(0, targetVolume * eased));
      if (progress < 1) {
        this.fadeRafId = win.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
      }
    };
    this.fadeRafId = win.requestAnimationFrame(step);
  }

  private cancelFade(): void {
    const win = this.document.defaultView;
    if (win && this.fadeRafId !== null) {
      win.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private stopAudioElement(): void {
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  private startPreludeEngine(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }

    this.stopPreludeEngine();

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.36, ctx.currentTime + 2.4);
    master.connect(ctx.destination);
    this.masterGain = master;

    this.currentBarIndex = 0;
    this.nextBarTime = ctx.currentTime + 0.14;
    this.isPlaying.set(true);

    // Schedule first bar immediately, then keep lookahead fed cleanly
    this.scheduleBarsAhead();
    this.schedulerTimer = setInterval(() => this.scheduleBarsAhead(), 900);
  }

  private stopPreludeEngine(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    if (this.masterGain && this.audioCtx) {
      const gain = this.masterGain;
      const now = this.audioCtx.currentTime;
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      } catch {
        // Ignore ramp edge cases
      }
      setTimeout(() => {
        try {
          gain.disconnect();
        } catch {
          // Already disconnected
        }
      }, 520);
      this.masterGain = null;
    }
  }

  private scheduleBarsAhead(): void {
    const ctx = this.audioCtx;
    const master = this.masterGain;
    if (!ctx || !master || !this.isPlaying()) {
      return;
    }

    const lookaheadUntil = ctx.currentTime + 2.6;
    while (this.nextBarTime < lookaheadUntil) {
      const bar = ROMANTIC_PRELUDE_BARS[this.currentBarIndex % ROMANTIC_PRELUDE_BARS.length];
      this.scheduleBar(ctx, master, bar, this.nextBarTime);
      this.nextBarTime += BAR_DURATION_SEC;
      this.currentBarIndex += 1;
    }
  }

  private scheduleBar(
    ctx: AudioContext,
    master: GainNode,
    bar: ChordBar,
    barStart: number,
  ): void {
    // 1. Warm legato cello & low string pad sustaining smoothly under the bar
    this.playCelloVoice(ctx, master, bar.bassHz, barStart, BAR_DURATION_SEC + 0.6, 0.16);
    this.playCelloVoice(ctx, master, bar.fifthHz, barStart + 0.12, BAR_DURATION_SEC + 0.4, 0.085);

    // 2. Intimate felt-piano arpeggio with subtle human rubato & phrasing
    bar.notesHz.forEach((freq, idx) => {
      const rubato = idx === 0 ? 0 : (idx % 2 === 1 ? 0.012 : -0.008);
      const time = barStart + idx * EIGHTH_NOTE_SEC + rubato;
      // Gentle melodic emphasis on bar downbeat and upper singing voice
      const velocity = idx === 0 ? 0.24 : idx === 4 || idx === 5 ? 0.2 : 0.145;
      this.playFeltPianoNote(ctx, master, freq, time, velocity);
    });
  }

  private playFeltPianoNote(
    ctx: AudioContext,
    master: GainNode,
    freq: number,
    startTime: number,
    velocity: number,
  ): void {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2200, freq * 5.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.45), startTime + 2.4);
    filter.Q.setValueAtTime(0.7, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.016);
    env.gain.exponentialRampToValueAtTime(velocity * 0.36, startTime + 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 3.1);

    // Warm fundamental + subtle felt overtone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, startTime);
    osc2Gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.9);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);

    filter.connect(env);
    env.connect(master);

    // Route warm send into villa hall reverb
    if (this.reverbNode) {
      const wet = ctx.createGain();
      wet.gain.setValueAtTime(0.42, startTime);
      env.connect(wet);
      wet.connect(this.reverbNode);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + 3.25);
    osc2.stop(startTime + 1.0);
  }

  private playCelloVoice(
    ctx: AudioContext,
    master: GainNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
  ): void {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, startTime);
    filter.frequency.linearRampToValueAtTime(520, startTime + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(290, startTime + duration);
    filter.Q.setValueAtTime(0.8, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 1.35);
    env.gain.linearRampToValueAtTime(peakGain * 0.85, startTime + duration - 1.1);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.3);

    // Gently detuned pair for rich acoustic string warmth
    const oscA = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.setValueAtTime(freq * 0.998, startTime);

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(freq * 1.002, startTime);

    const mixA = ctx.createGain();
    mixA.gain.setValueAtTime(0.35, startTime);
    const mixB = ctx.createGain();
    mixB.gain.setValueAtTime(0.65, startTime);

    oscA.connect(mixA);
    oscB.connect(mixB);
    mixA.connect(filter);
    mixB.connect(filter);

    filter.connect(env);
    env.connect(master);

    if (this.reverbNode) {
      const wet = ctx.createGain();
      wet.gain.setValueAtTime(0.35, startTime);
      env.connect(wet);
      wet.connect(this.reverbNode);
    }

    oscA.start(startTime);
    oscB.start(startTime);
    oscA.stop(startTime + duration + 0.4);
    oscB.stop(startTime + duration + 0.4);
  }

  private ensureContext(): AudioContext | null {
    if (this.audioCtx) {
      return this.audioCtx;
    }

    const win = this.document.defaultView as
      | (Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext })
      | null;
    const Ctor = win?.AudioContext ?? win?.webkitAudioContext;
    if (!Ctor) {
      return null;
    }

    try {
      const ctx = new Ctor();
      this.audioCtx = ctx;
      this.reverbNode = this.createHallReverb(ctx);
      if (this.reverbNode) {
        const reverbReturn = ctx.createGain();
        reverbReturn.gain.setValueAtTime(0.45, ctx.currentTime);
        this.reverbNode.connect(reverbReturn);
        reverbReturn.connect(ctx.destination);
      }
      return ctx;
    } catch {
      return null;
    }
  }

  private createHallReverb(ctx: AudioContext): ConvolverNode | null {
    if (typeof ctx.createConvolver !== 'function') {
      return null;
    }
    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.floor(sampleRate * 2.5);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.8);
        const white = (Math.random() * 2 - 1) * decay;
        // Soft lowpass smoothing so hall tail feels warm and velvety
        prev = prev * 0.72 + white * 0.28;
        data[i] = prev * 0.45;
      }
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }
}
