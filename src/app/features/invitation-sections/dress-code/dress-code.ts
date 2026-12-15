import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-dress-code-section',
  imports: [ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="stationery-section dress-code-section"
      appScrollReveal
      aria-labelledby="dress-code-heading"
    >
      <img
        class="dress-floral dress-floral-left"
        [src]="config().assets.openPeony"
        alt=""
        width="181"
        height="139"
        loading="lazy"
        decoding="async"
        data-reveal-floral
        aria-hidden="true"
      />

      <div class="stationery-inner dress-code-inner">
        <p class="stationery-eyebrow" data-reveal-item>
          {{ config().dressCode.eyebrow }}
        </p>

        <h2
          id="dress-code-heading"
          class="stationery-heading"
          data-reveal-item
          data-reveal-delay="1"
        >
          {{ config().dressCode.heading }}
        </h2>

        <!-- Minimal bespoke fine-line couture SVG silhouettes (gown & evening tuxedo) -->
        <div class="attire-illustrations" data-reveal-item data-reveal-delay="2" aria-hidden="true">
          <svg class="attire-svg" viewBox="0 0 180 96" fill="none">
            <!-- Evening Gown Line Drawing -->
            <g transform="translate(26, 6)">
              <path
                d="M20 12 C 23 17, 29 17, 32 12 M20 12 L16 28 L36 28 L32 12"
                stroke="#B68F59"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M16 28 C 12 46, 7 66, 4 82 C 18 85, 34 85, 48 82 C 45 66, 40 46, 36 28"
                stroke="#702536"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M18 28 Q 26 32, 34 28 M23 34 C 21 52, 19 68, 17 82 M29 34 C 31 52, 33 68, 35 82"
                stroke="#C6A16D"
                stroke-width="0.85"
                opacity="0.72"
              />
            </g>

            <!-- Center fine vertical rule -->
            <line
              x1="90"
              y1="20"
              x2="90"
              y2="78"
              stroke="#C6A16D"
              stroke-width="0.75"
              opacity="0.55"
            />

            <!-- Tailored Evening Suit Line Drawing -->
            <g transform="translate(106, 8)">
              <path
                d="M12 16 L24 10 L36 16 L44 38 L38 40 L34 26 L34 78 L25 78 L24 49 L23 78 L14 78 L14 26 L10 40 L4 38 L12 16 Z"
                stroke="#702536"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M18 13 L24 30 L30 13"
                stroke="#B68F59"
                stroke-width="1.15"
                stroke-linejoin="round"
              />
              <!-- Delicate bow tie -->
              <path
                d="M20.5 17.5 L24 19.2 L27.5 17.5 L27.5 21.2 L24 19.6 L20.5 21.2 Z"
                fill="#702536"
                fill-opacity="0.75"
              />
            </g>
          </svg>
        </div>

        <h3 class="attire-title" data-reveal-item data-reveal-delay="2">
          {{ config().dressCode.attireTitle }}
        </h3>

        <p class="stationery-body dress-description" data-reveal-item data-reveal-delay="3">
          {{ config().dressCode.description }}
        </p>

        <p class="palette-heading" data-reveal-item data-reveal-delay="3">
          {{ config().dressCode.paletteLabel }}
        </p>

        <ul class="swatch-list" aria-label="Suggested wedding color palette">
          @for (swatch of config().dressCode.swatches; track swatch.name; let i = $index) {
            <li
              class="swatch-item"
              data-reveal-item
              [attr.data-reveal-delay]="i + 1"
            >
              <span
                class="swatch-medallion"
                [style.--swatch-color]="swatch.hex"
                aria-hidden="true"
              >
                <span class="swatch-fill"></span>
              </span>
              <span class="swatch-name">{{ swatch.name }}</span>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .dress-code-section {
      background: linear-gradient(
        180deg,
        transparent 0%,
        rgba(232, 189, 180, 0.14) 22%,
        rgba(232, 189, 180, 0.14) 78%,
        transparent 100%
      );
    }

    .dress-code-inner {
      max-width: 580px;
    }

    .dress-floral {
      position: absolute;
      z-index: 1;
      pointer-events: none;
      opacity: 0.78;
      filter: drop-shadow(0 8px 14px rgba(87, 59, 53, 0.13));
    }

    .dress-floral-left {
      bottom: clamp(14px, 4vw, 32px);
      left: clamp(-28px, -3vw, 20px);
      width: clamp(82px, 22vw, 136px);
      height: auto;
      transform: rotate(-16deg);
    }

    .attire-illustrations {
      display: flex;
      justify-content: center;
      margin: clamp(18px, 3.2dvh, 26px) 0 14px;
    }

    .attire-svg {
      width: clamp(148px, 44vw, 192px);
      height: auto;
    }

    .attire-title {
      margin: 0 0 12px;
      font-family: var(--font-serif);
      font-size: clamp(1.18rem, 3.8vw, 1.44rem);
      font-weight: 500;
      letter-spacing: 0.08em;
      color: var(--dawa-burgundy);
    }

    .dress-description {
      font-size: clamp(0.92rem, 2.7vw, 1.02rem);
    }

    .palette-heading {
      margin: clamp(26px, 4.4dvh, 36px) 0 18px;
      font-family: var(--font-sans);
      font-size: 0.64rem;
      font-weight: 500;
      letter-spacing: 0.26em;
      padding-inline-start: 0.26em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .swatch-list {
      list-style: none;
      margin: 0 auto;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 22px 14px;
      max-width: 460px;
    }

    .swatch-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    .swatch-medallion {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: clamp(56px, 14vw, 66px);
      height: clamp(56px, 14vw, 66px);
      border-radius: 50%;
      padding: 4px;
      border: 1px solid rgba(198, 161, 109, 0.72);
      background: rgba(252, 244, 238, 0.75);
      box-shadow: 0 8px 18px -10px rgba(87, 59, 53, 0.36);
    }

    .swatch-fill {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background:
        radial-gradient(
          circle at 32% 28%,
          rgba(255, 255, 255, 0.28) 0%,
          transparent 54%
        ),
        var(--swatch-color);
      box-shadow: inset 0 -4px 10px rgba(42, 18, 20, 0.16);
    }

    .swatch-name {
      font-family: var(--font-serif);
      font-size: clamp(0.86rem, 2.5vw, 0.96rem);
      color: var(--dawa-brown);
      letter-spacing: 0.03em;
    }

    @media (min-width: 520px) {
      .swatch-list {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        max-width: 540px;
      }
    }

    @media (min-width: 768px) {
      .dress-floral-left {
        left: max(18px, calc(50% - 390px));
      }
    }
  `,
})
export class DressCodeSection {
  readonly config = input.required<WeddingInvitationConfig>();
}
