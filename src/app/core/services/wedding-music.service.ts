import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { MusicConfig } from '../config/wedding-invitation.config';

@Injectable({ providedIn: 'root' })
export class WeddingMusicService {
  private readonly document = inject(DOCUMENT);

  readonly isPlaying = signal<boolean>(false);
  readonly userPaused = signal<boolean>(false);

  private audioEl: HTMLAudioElement | null = null;
  private audioSrcLoaded: string | null = null;
  private fadeRafId: number | null = null;

  isAvailable(config: MusicConfig | null | undefined): boolean {
    if (!config || !config.enabled) {
      return false;
    }
    return Boolean(config.src?.trim());
  }

  /**
   * Starts the invitation music gracefully with a smooth fade-in upon tapping/unsealing
   * the wax seal (respects browser autoplay policy and any prior user mute/pause choice).
   */
  startOnSealOpen(config: MusicConfig | null | undefined, muted: boolean): void {
    if (!this.isAvailable(config) || muted || this.userPaused() || this.isPlaying()) {
      return;
    }
    void this.play(config!);
  }

  async toggle(config: MusicConfig): Promise<void> {
    if (!this.isAvailable(config)) {
      return;
    }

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
      await this.playAudioElement(src);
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
}
