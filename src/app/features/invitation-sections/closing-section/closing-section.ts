import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import { GoldOrnament } from '../../../shared/components/gold-ornament/gold-ornament';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-closing-section',
  imports: [GoldOrnament, ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer
      class="stationery-section closing-section"
      appScrollReveal
      (revealed)="onRevealed()"
      aria-label="Wedding invitation closing"
    >
      <!-- Subtle drifting blush rose petals (verified clean petal-01 & petal-03 cutouts; transform/opacity only) -->
      <div class="closing-petals" [class.is-active]="isRevealed()" aria-hidden="true">
        <img
          class="closing-petal closing-petal-1"
          [src]="config().assets.petalOne"
          alt=""
          width="57"
          height="44"
          loading="lazy"
        />
        <img
          class="closing-petal closing-petal-2"
          [src]="config().assets.petalThree"
          alt=""
          width="55"
          height="51"
          loading="lazy"
        />
        <img
          class="closing-petal closing-petal-3"
          [src]="config().assets.petalOne"
          alt=""
          width="57"
          height="44"
          loading="lazy"
        />
      </div>

      <!-- Clean floral corner blooms -->
      <img
        class="closing-floral closing-floral-left"
        [src]="config().assets.openPeony"
        alt=""
        width="181"
        height="139"
        loading="lazy"
        decoding="async"
        data-reveal-floral
        aria-hidden="true"
      />
      <img
        class="closing-floral closing-floral-right"
        [src]="config().assets.pinkRose"
        alt=""
        width="172"
        height="138"
        loading="lazy"
        decoding="async"
        data-reveal-floral
        aria-hidden="true"
      />

      <div class="stationery-inner closing-inner">
        <!-- Bespoke fine-line twin swans heirloom emblem (clean vector alternative to swans.png extraction halo) -->
        <div class="swans-emblem" data-reveal-item aria-hidden="true">
          <svg class="swans-svg" viewBox="0 0 240 124" fill="none">
            <!-- Left swan: graceful S-neck curving inward toward center heart -->
            <path
              d="M34 86 C 48 80, 56 60, 74 58 C 86 57, 94 64, 98 76 C 102 68, 102 52, 96 38 C 91 26, 98 16, 109 18 C 117 20, 118 28, 114 34"
              stroke="#702536"
              stroke-width="1.35"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- Left beak facing right -->
            <path
              d="M114 33 L119 37 L113 37"
              stroke="#B68F59"
              stroke-width="1.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- Left wing plumage & waterline body -->
            <path
              d="M34 86 C 58 88, 86 88, 111 86 M46 78 C 60 66, 76 66, 92 78 M56 71 C 68 62, 80 62, 92 71"
              stroke="#C6A16D"
              stroke-width="1.05"
              stroke-linecap="round"
            />

            <!-- Right mirrored swan facing left -->
            <g transform="translate(240 0) scale(-1 1)">
              <path
                d="M34 86 C 48 80, 56 60, 74 58 C 86 57, 94 64, 98 76 C 102 68, 102 52, 96 38 C 91 26, 98 16, 109 18 C 117 20, 118 28, 114 34"
                stroke="#702536"
                stroke-width="1.35"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M114 33 L119 37 L113 37"
                stroke="#B68F59"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M34 86 C 58 88, 86 88, 111 86 M46 78 C 60 66, 76 66, 92 78 M56 71 C 68 62, 80 62, 92 71"
                stroke="#C6A16D"
                stroke-width="1.05"
                stroke-linecap="round"
              />
            </g>

            <!-- Delicate water reflection ripples -->
            <path
              d="M26 95 Q 72 91, 120 95 Q 168 99, 214 95"
              stroke="#C6A16D"
              stroke-width="1"
              stroke-linecap="round"
              opacity="0.72"
            />
            <path
              d="M52 104 Q 120 108, 188 104"
              stroke="#C6A16D"
              stroke-width="0.85"
              stroke-linecap="round"
              opacity="0.54"
            />
            <path
              d="M84 112 Q 120 115, 156 112"
              stroke="#C6A16D"
              stroke-width="0.7"
              stroke-linecap="round"
              opacity="0.4"
            />
          </svg>
        </div>

        <p class="closing-message" data-reveal-item data-reveal-delay="1">
          {{ config().closing.message }}
        </p>

        <div class="closing-ornament" data-reveal-item data-reveal-delay="2">
          <app-gold-ornament [compact]="true" [drawn]="isRevealed()" />
        </div>

        <p class="closing-signoff" data-reveal-item data-reveal-delay="2">
          {{ config().closing.signOff }}
        </p>

        <p class="closing-names" data-reveal-item data-reveal-delay="3">
          <span>{{ config().couple.partnerOne }}</span>
          <span class="closing-amp" aria-hidden="true">{{ config().couple.ampersand }}</span>
          <span>{{ config().couple.partnerTwo }}</span>
        </p>

        @if (config().closing.showReplayButton) {
          <div class="closing-replay-wrap" data-reveal-item data-reveal-delay="4">
            <button
              type="button"
              class="closing-replay-btn"
              (click)="replayRequested.emit()"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 12a9 9 0 1 0 2.64-6.36L3 8.28M3 3v5.28h5.28"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>{{ config().closing.replayLabel }}</span>
            </button>
          </div>
        }

        @if (config().brand.showFooterBrand) {
          <div class="closing-colophon" data-reveal-item data-reveal-delay="4">
            <span class="colophon-brand">{{ config().brand.name }}</span>
            <span class="colophon-dot" aria-hidden="true">&middot;</span>
            <span class="colophon-collection">{{ config().brand.collection }}</span>
          </div>
        }
      </div>
    </footer>
  `,
  styles: `
    :host {
      display: block;
    }

    .closing-section {
      padding-top: clamp(68px, 11dvh, 112px);
      padding-bottom: max(clamp(48px, 8dvh, 80px), env(safe-area-inset-bottom));
      overflow: hidden;
    }

    .closing-inner {
      max-width: 540px;
    }

    .swans-emblem {
      display: flex;
      justify-content: center;
      margin-bottom: 18px;
    }

    .swans-svg {
      width: clamp(168px, 50vw, 224px);
      height: auto;
    }

    .closing-message {
      margin: 0 auto;
      max-width: 26ch;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: clamp(1.12rem, 3.6vw, 1.36rem);
      line-height: 1.56;
      color: var(--dawa-brown);
    }

    .closing-ornament {
      margin: 22px auto;
    }

    .closing-signoff {
      margin: 0 0 8px;
      font-family: var(--font-sans);
      font-size: 0.68rem;
      font-weight: 500;
      letter-spacing: 0.28em;
      padding-inline-start: 0.28em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .closing-names {
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: center;
      gap: 0.2em;
      font-family: var(--font-script);
      font-size: clamp(2.65rem, 11vw, 3.85rem);
      line-height: 1.05;
      color: var(--dawa-burgundy);
    }

    .closing-amp {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.54em;
      color: var(--dawa-gold-muted);
    }

    .closing-replay-wrap {
      margin-top: 32px;
    }

    .closing-replay-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      min-height: 44px;
      padding: 11px 24px;
      border: 1px solid rgba(198, 161, 109, 0.72);
      background: rgba(252, 244, 238, 0.78);
      color: var(--dawa-brown);
      font-family: var(--font-sans);
      font-size: 0.68rem;
      font-weight: 500;
      letter-spacing: 0.22em;
      padding-inline-start: calc(24px + 0.22em);
      text-transform: uppercase;
      cursor: pointer;
      transition:
        background-color 220ms ease,
        border-color 220ms ease,
        color 220ms ease,
        transform 220ms var(--ease-luxury);
    }

    .closing-replay-btn:hover {
      border-color: var(--dawa-burgundy);
      color: var(--dawa-burgundy);
      background: rgba(252, 244, 238, 0.96);
      transform: translateY(-1px);
    }

    .closing-colophon {
      margin-top: clamp(38px, 6dvh, 54px);
      padding-top: 20px;
      border-top: 1px solid rgba(198, 161, 109, 0.34);
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--dawa-brown-soft);
      opacity: 0.82;
    }

    .colophon-brand {
      font-family: var(--font-brand);
      font-size: 0.82rem;
      font-weight: 600;
      letter-spacing: 0;
      direction: ltr;
      unicode-bidi: isolate;
    }

    .colophon-collection {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.78rem;
      letter-spacing: 0.08em;
    }

    .closing-floral {
      position: absolute;
      bottom: -8px;
      z-index: 1;
      pointer-events: none;
      opacity: 0.78;
      filter: drop-shadow(0 8px 14px rgba(87, 59, 53, 0.14));
    }

    .closing-floral-left {
      left: clamp(-30px, -4vw, 18px);
      width: clamp(80px, 22vw, 134px);
      height: auto;
      transform: rotate(-18deg);
    }

    .closing-floral-right {
      right: clamp(-30px, -4vw, 18px);
      width: clamp(76px, 20vw, 126px);
      height: auto;
      transform: rotate(18deg);
    }

    .closing-petals {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      overflow: hidden;
    }

    .closing-petal {
      position: absolute;
      top: -36px;
      opacity: 0;
      height: auto;
      will-change: transform, opacity;
    }

    .closing-petal-1 {
      left: 16%;
      width: 24px;
    }

    .closing-petal-2 {
      left: 54%;
      width: 20px;
    }

    .closing-petal-3 {
      left: 82%;
      width: 22px;
    }

    .closing-petals.is-active .closing-petal-1 {
      animation: gentle-petal-fall 11s ease-in-out 0.6s 3 both;
    }

    .closing-petals.is-active .closing-petal-2 {
      animation: gentle-petal-fall 13s ease-in-out 3.2s 3 both;
    }

    .closing-petals.is-active .closing-petal-3 {
      animation: gentle-petal-fall 12s ease-in-out 5.4s 3 both;
    }

    @keyframes gentle-petal-fall {
      0% {
        opacity: 0;
        transform: translate3d(0, 0, 0) rotate(-18deg);
      }
      14% {
        opacity: 0.62;
      }
      78% {
        opacity: 0.45;
      }
      100% {
        opacity: 0;
        transform: translate3d(26px, 380px, 0) rotate(135deg);
      }
    }

    @media (min-width: 768px) {
      .closing-floral-left {
        left: max(18px, calc(50% - 390px));
      }

      .closing-floral-right {
        right: max(18px, calc(50% - 390px));
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .closing-petal {
        display: none;
      }
    }
  `,
})
export class ClosingSection {
  readonly config = input.required<WeddingInvitationConfig>();
  readonly replayRequested = output<void>();

  protected readonly isRevealed = signal(false);

  protected onRevealed(): void {
    this.isRevealed.set(true);
  }
}
