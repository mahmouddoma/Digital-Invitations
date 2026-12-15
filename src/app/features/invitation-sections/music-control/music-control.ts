import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { MusicConfig } from '../../../core/config/wedding-invitation.config';
import { WeddingMusicService } from '../../../core/services/wedding-music.service';

@Component({
  selector: 'app-music-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isAvailable()) {
      <button
        type="button"
        class="music-fab"
        [class.is-playing]="isPlaying()"
        [attr.aria-pressed]="isPlaying()"
        [attr.aria-label]="buttonAriaLabel()"
        [title]="config().trackTitle"
        (click)="togglePlayback()"
      >
        @if (isPlaying()) {
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="6.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
            <rect x="14" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
          </svg>
        } @else {
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M9 18V7l10-2v11"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="6.5" cy="18.5" r="2.5" stroke="currentColor" stroke-width="1.5" />
            <circle cx="16.5" cy="16.5" r="2.5" stroke="currentColor" stroke-width="1.5" />
          </svg>
        }
      </button>
    }
  `,
  styles: `
    :host {
      display: contents;
    }

    .music-fab {
      position: fixed;
      right: max(16px, env(safe-area-inset-right));
      bottom: max(18px, env(safe-area-inset-bottom));
      z-index: 35;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid rgba(198, 161, 109, 0.72);
      background: rgba(252, 244, 238, 0.88);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: var(--dawa-burgundy);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 8px 20px -8px rgba(87, 59, 53, 0.34);
      transition:
        transform 220ms var(--ease-luxury),
        background-color 220ms ease,
        border-color 220ms ease;
    }

    .music-fab:hover {
      background: rgba(252, 244, 238, 0.98);
      border-color: var(--dawa-burgundy);
      transform: translateY(-1px);
    }

    .music-fab.is-playing {
      background: var(--dawa-burgundy);
      border-color: var(--dawa-burgundy);
      color: var(--dawa-ivory-light);
    }
  `,
})
export class MusicControl {
  private readonly musicService = inject(WeddingMusicService);

  readonly config = input.required<MusicConfig>();

  protected readonly isPlaying = this.musicService.isPlaying;

  protected readonly isAvailable = computed(() =>
    this.musicService.isAvailable(this.config()),
  );

  protected readonly buttonAriaLabel = computed(() =>
    this.isPlaying()
      ? `Pause ${this.config().trackTitle}`
      : `Play ${this.config().trackTitle}`,
  );

  protected async togglePlayback(): Promise<void> {
    await this.musicService.toggle(this.config());
  }
}
