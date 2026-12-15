import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

/**
 * Ultra-subtle synthesized tactile foley for luxury stationery interactions:
 * wax seal release, heavy cotton flap unfold, and 600gsm card slide.
 * Lazily initializes Web Audio strictly on a user gesture and degrades silently
 * in headless/unsupported runtimes or when muted/reduced-motion is active.
 */
@Injectable({ providedIn: 'root' })
export class EnvelopeFoleyService {
  private readonly document = inject(DOCUMENT);
  private audioCtx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  readonly muted = signal<boolean>(false);

  toggleMute(): void {
    this.muted.update((v) => !v);
  }

  /** Must be called inside a user gesture handler to satisfy browser autoplay policy. */
  unlock(): void {
    if (this.muted()) {
      return;
    }
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
  }

  /** Soft waxy adhesion pop + brief micro-peel crackle when unsealing the wax stamp. */
  playSealRelease(reducedMotion: boolean): void {
    if (this.muted() || reducedMotion) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') {
      return;
    }

    const now = ctx.currentTime;

    // Warm low-mid tactile thump (wax breaking contact with cotton paper)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.065);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);

    // Subtle crisp peel texture
    const buffer = this.ensureNoiseBuffer(ctx);
    if (!buffer) {
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, now + 0.01);
    filter.frequency.exponentialRampToValueAtTime(920, now + 0.09);
    filter.Q.setValueAtTime(1.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now + 0.01);
    noiseGain.gain.linearRampToValueAtTime(0.022, now + 0.024);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    src.start(now + 0.01, Math.random() * 0.4, 0.11);
  }

  /** Airy, heavyweight 350gsm cotton flap opening whisper. */
  playFlapUnfold(reducedMotion: boolean): void {
    if (this.muted() || reducedMotion) {
      return;
    }
    const ctx = this.ensureContext();
    const buffer = ctx ? this.ensureNoiseBuffer(ctx) : null;
    if (!ctx || !buffer || ctx.state !== 'running') {
      return;
    }

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(340, now);
    bandpass.frequency.exponentialRampToValueAtTime(840, now + 0.28);
    bandpass.frequency.exponentialRampToValueAtTime(420, now + 0.56);
    bandpass.Q.setValueAtTime(0.95, now);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1600, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    src.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    src.start(now, Math.random() * 0.35, 0.62);
  }

  /** Velvety 600gsm cotton card gliding out of the pocket sleeve. */
  playCardSlide(reducedMotion: boolean): void {
    if (this.muted() || reducedMotion) {
      return;
    }
    const ctx = this.ensureContext();
    const buffer = ctx ? this.ensureNoiseBuffer(ctx) : null;
    if (!ctx || !buffer || ctx.state !== 'running') {
      return;
    }

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(560, now);
    bandpass.frequency.exponentialRampToValueAtTime(1280, now + 0.32);
    bandpass.frequency.exponentialRampToValueAtTime(760, now + 0.52);
    bandpass.Q.setValueAtTime(1.35, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.026, now + 0.1);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.34);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);

    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    src.start(now, Math.random() * 0.3, 0.58);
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
      this.audioCtx = new Ctor();
    } catch {
      this.audioCtx = null;
    }
    return this.audioCtx;
  }

  private ensureNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.noiseBuffer) {
      return this.noiseBuffer;
    }

    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.floor(sampleRate * 1.4);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Warm pink-tinted noise so paper rustle sounds soft and cotton-like, never harsh white hiss
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
    }

    this.noiseBuffer = buffer;
    return buffer;
  }
}
