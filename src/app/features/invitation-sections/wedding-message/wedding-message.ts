import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import { GoldOrnament } from '../../../shared/components/gold-ornament/gold-ornament';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-wedding-message-section',
  imports: [GoldOrnament, ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="stationery-section message-section"
      appScrollReveal
      (revealed)="onRevealed()"
      aria-labelledby="wedding-message-heading"
    >
      <!-- Subtle corner botanical compositions (verified clean cutouts + fine-line SVG sprigs) -->
      <div class="floral-corner floral-corner-top-left" data-reveal-floral aria-hidden="true">
        <svg class="corner-sprig" viewBox="0 0 140 120" fill="none">
          <path
            d="M12 14 C 42 36, 72 56, 122 96"
            stroke="#C6A16D"
            stroke-width="1.15"
            stroke-linecap="round"
            opacity="0.72"
          />
          <path
            d="M42 36 C 52 20, 68 18, 76 28 C 64 38, 52 40, 42 36 Z"
            fill="#A3AD94"
            fill-opacity="0.28"
            stroke="#C6A16D"
            stroke-width="0.9"
          />
          <path
            d="M66 53 C 54 66, 56 82, 68 88 C 76 76, 74 62, 66 53 Z"
            fill="#A3AD94"
            fill-opacity="0.24"
            stroke="#C6A16D"
            stroke-width="0.9"
          />
          <path
            d="M88 70 C 98 56, 114 54, 121 64 C 110 73, 98 74, 88 70 Z"
            fill="#A3AD94"
            fill-opacity="0.26"
            stroke="#C6A16D"
            stroke-width="0.9"
          />
        </svg>
        <img
          class="corner-bloom corner-bloom-peony"
          [src]="config().assets.openPeony"
          alt=""
          width="181"
          height="139"
          loading="lazy"
          decoding="async"
        />
      </div>

      <div class="floral-corner floral-corner-bottom-right" data-reveal-floral aria-hidden="true">
        <svg class="corner-sprig corner-sprig-mirrored" viewBox="0 0 140 120" fill="none">
          <path
            d="M12 14 C 42 36, 72 56, 122 96"
            stroke="#C6A16D"
            stroke-width="1.15"
            stroke-linecap="round"
            opacity="0.72"
          />
          <path
            d="M42 36 C 52 20, 68 18, 76 28 C 64 38, 52 40, 42 36 Z"
            fill="#A3AD94"
            fill-opacity="0.28"
            stroke="#C6A16D"
            stroke-width="0.9"
          />
          <path
            d="M66 53 C 54 66, 56 82, 68 88 C 76 76, 74 62, 66 53 Z"
            fill="#A3AD94"
            fill-opacity="0.24"
            stroke="#C6A16D"
            stroke-width="0.9"
          />
        </svg>
        <img
          class="corner-bloom corner-bloom-rose"
          [src]="config().assets.pinkRose"
          alt=""
          width="172"
          height="138"
          loading="lazy"
          decoding="async"
        />
      </div>

      <div class="stationery-inner message-inner">
        <p class="stationery-eyebrow" data-reveal-item>
          {{ config().weddingMessage.eyebrow }}
        </p>

        <p class="message-family-line" data-reveal-item data-reveal-delay="1">
          {{ config().weddingMessage.familyLine }}
        </p>

        <h2
          id="wedding-message-heading"
          class="message-couple-names"
          data-reveal-item
          data-reveal-delay="2"
        >
          <span>{{ config().couple.partnerOne }}</span>
          <span class="message-ampersand" aria-hidden="true">{{ config().couple.ampersand }}</span>
          <span>{{ config().couple.partnerTwo }}</span>
        </h2>

        <div class="message-ornament" data-reveal-item data-reveal-delay="2">
          <app-gold-ornament [drawn]="isRevealed()" />
        </div>

        <p class="stationery-body message-prose" data-reveal-item data-reveal-delay="3">
          {{ config().weddingMessage.invitationText }}
        </p>

        @if (config().weddingMessage.blessingNote) {
          <p class="message-blessing" data-reveal-item data-reveal-delay="4">
            {{ config().weddingMessage.blessingNote }}
          </p>
        }
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .message-section {
      padding-block: clamp(72px, 11.5dvh, 118px);
    }

    .message-inner {
      max-width: 560px;
      padding: clamp(28px, 5vw, 44px) clamp(12px, 3vw, 24px);
    }

    .message-family-line {
      margin: 14px 0 12px;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: clamp(1rem, 3.2vw, 1.18rem);
      letter-spacing: 0.04em;
      color: var(--dawa-brown-soft);
    }

    .message-couple-names {
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: center;
      gap: 0.22em;
      font-family: var(--font-script);
      font-weight: 400;
      font-size: clamp(2.8rem, 11.5vw, 4.15rem);
      line-height: 1.06;
      color: var(--dawa-burgundy);
    }

    .message-ampersand {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.56em;
      color: var(--dawa-gold-muted);
      margin-inline: 0.08em;
    }

    .message-ornament {
      margin: clamp(18px, 3dvh, 28px) auto;
    }

    .message-prose {
      font-size: clamp(1rem, 3.1vw, 1.14rem);
      line-height: 1.82;
      color: var(--dawa-brown);
    }

    .message-blessing {
      margin: 18px auto 0;
      max-width: 38ch;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: clamp(0.86rem, 2.5vw, 0.96rem);
      line-height: 1.7;
      color: var(--dawa-brown-soft);
    }

    .floral-corner {
      position: absolute;
      z-index: 1;
      pointer-events: none;
    }

    .floral-corner-top-left {
      top: clamp(12px, 3vw, 28px);
      left: clamp(-24px, -2vw, 16px);
      width: clamp(112px, 28vw, 180px);
    }

    .floral-corner-bottom-right {
      bottom: clamp(8px, 2.5vw, 24px);
      right: clamp(-22px, -2vw, 18px);
      width: clamp(104px, 26vw, 168px);
    }

    .corner-sprig {
      position: absolute;
      inset: 0;
      width: 100%;
      height: auto;
      overflow: visible;
    }

    .corner-sprig-mirrored {
      transform: scale(-1, -1);
    }

    .corner-bloom {
      position: relative;
      height: auto;
      opacity: 0.9;
      filter: drop-shadow(0 8px 14px rgba(87, 59, 53, 0.14));
    }

    .corner-bloom-peony {
      width: 68%;
      transform: rotate(-14deg);
    }

    .corner-bloom-rose {
      width: 66%;
      margin-left: auto;
      transform: rotate(12deg);
    }

    @media (min-width: 768px) {
      .floral-corner-top-left {
        left: max(20px, calc(50% - 370px));
      }

      .floral-corner-bottom-right {
        right: max(20px, calc(50% - 370px));
      }
    }
  `,
})
export class WeddingMessageSection {
  readonly config = input.required<WeddingInvitationConfig>();
  protected readonly isRevealed = signal(false);

  protected onRevealed(): void {
    this.isRevealed.set(true);
  }
}
