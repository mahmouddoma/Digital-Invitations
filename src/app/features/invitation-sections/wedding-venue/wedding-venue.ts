import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-wedding-venue-section',
  imports: [ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="stationery-section venue-section"
      appScrollReveal
      aria-labelledby="venue-heading"
    >
      <div class="stationery-inner venue-inner">
        <p class="stationery-eyebrow" data-reveal-item>
          {{ config().venue.eyebrow }}
        </p>

        <h2
          id="venue-heading"
          class="stationery-heading"
          data-reveal-item
          data-reveal-delay="1"
        >
          {{ config().venue.heading }}
        </h2>

        <!-- Immersive decorative watercolor lakeside artwork (never presented as actual venue photo) -->
        <figure class="venue-panorama-figure" data-reveal-item data-reveal-delay="2">
          <div class="venue-panorama-frame">
            <img
              class="venue-panorama-art"
              [src]="config().assets.lakesidePanorama"
              alt="Decorative lakeside floral terrace watercolor illustration"
              width="1200"
              height="450"
              loading="lazy"
              decoding="async"
            />
            <div class="venue-panorama-vignette" aria-hidden="true"></div>
          </div>
          <figcaption class="venue-panorama-caption">
            {{ config().venue.scenicArtworkCaption }}
          </figcaption>
        </figure>

        <!-- Optional actual venue photograph when configured -->
        @if (config().venue.venuePhotoUrl) {
          <figure class="venue-photo-figure" data-reveal-item data-reveal-delay="2">
            <img
              class="venue-photo"
              [src]="config().venue.venuePhotoUrl"
              [alt]="config().venue.venuePhotoAlt"
              loading="lazy"
              decoding="async"
            />
          </figure>
        }

        <div class="venue-details" data-reveal-item data-reveal-delay="3">
          @if (config().venue.isDemoVenue) {
            <p class="venue-demo-rubric">{{ config().venue.demoLabel }}</p>
          }

          <h3 class="venue-name">{{ config().venue.name }}</h3>

          <address class="venue-address">
            @for (line of config().venue.addressLines; track line) {
              <span class="venue-address-line">{{ line }}</span>
            }
          </address>

          <div class="stationery-rule venue-rule" aria-hidden="true"></div>

          <p class="venue-time-label">{{ config().venue.timeLabel }}</p>
          <p class="venue-time-value">{{ config().venue.timeValue }}</p>
        </div>

        <div class="venue-maps-action" data-reveal-item data-reveal-delay="4">
          @if (hasValidMapsUrl()) {
            <a
              class="venue-maps-btn"
              [href]="config().venue.mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linejoin="round"
                />
                <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="1.4" />
              </svg>
              <span>{{ config().venue.mapsButtonLabel }}</span>
            </a>
          } @else {
            <button
              type="button"
              class="venue-maps-btn is-disabled"
              disabled
              aria-disabled="true"
              aria-describedby="venue-maps-unavailable-note"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linejoin="round"
                />
                <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="1.4" />
              </svg>
              <span>{{ config().venue.mapsButtonLabel }}</span>
            </button>
            <p id="venue-maps-unavailable-note" class="venue-maps-note">
              {{ config().venue.mapsUnavailableLabel }}
            </p>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .venue-inner {
      max-width: 720px;
    }

    .venue-panorama-figure {
      margin: clamp(24px, 4dvh, 34px) 0 0;
    }

    .venue-panorama-frame {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 6;
      min-height: 156px;
      padding: 6px;
      border: 1px solid rgba(198, 161, 109, 0.56);
      background: rgba(252, 244, 238, 0.6);
      overflow: hidden;
    }

    .venue-panorama-art {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }

    .venue-panorama-vignette {
      position: absolute;
      inset: 6px;
      pointer-events: none;
      box-shadow: inset 0 0 24px rgba(87, 59, 53, 0.22);
    }

    .venue-panorama-caption {
      margin-top: 8px;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.74rem;
      letter-spacing: 0.04em;
      color: var(--dawa-brown-soft);
      opacity: 0.82;
    }

    .venue-photo-figure {
      margin: 24px auto 0;
      max-width: 440px;
      padding: 6px;
      border: 1px solid rgba(198, 161, 109, 0.5);
      background: rgba(252, 244, 238, 0.7);
    }

    .venue-photo {
      width: 100%;
      height: auto;
      aspect-ratio: 4 / 3;
      object-fit: cover;
    }

    .venue-details {
      margin-top: clamp(26px, 4.2dvh, 36px);
    }

    .venue-demo-rubric {
      margin: 0 0 8px;
      font-family: var(--font-sans);
      font-size: 0.62rem;
      font-weight: 500;
      letter-spacing: 0.24em;
      padding-inline-start: 0.24em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .venue-name {
      margin: 0;
      font-family: var(--font-serif);
      font-size: clamp(1.32rem, 4.4vw, 1.72rem);
      font-weight: 500;
      color: var(--dawa-burgundy);
      line-height: 1.28;
    }

    .venue-address {
      margin: 10px auto 0;
      font-style: normal;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-family: var(--font-serif);
      font-size: clamp(0.92rem, 2.7vw, 1.02rem);
      line-height: 1.6;
      color: var(--dawa-brown);
    }

    .venue-rule {
      margin-block: 20px;
    }

    .venue-time-label {
      margin: 0 0 4px;
      font-family: var(--font-sans);
      font-size: 0.64rem;
      font-weight: 500;
      letter-spacing: 0.24em;
      padding-inline-start: 0.24em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .venue-time-value {
      margin: 0;
      font-family: var(--font-serif);
      font-size: clamp(0.95rem, 2.8vw, 1.06rem);
      color: var(--dawa-brown);
    }

    .venue-maps-action {
      margin-top: 26px;
    }

    .venue-maps-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      min-height: 46px;
      padding: 12px 26px;
      border: 1px solid rgba(112, 37, 54, 0.5);
      background: rgba(252, 244, 238, 0.78);
      color: var(--dawa-burgundy);
      text-decoration: none;
      font-family: var(--font-sans);
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.2em;
      padding-inline-start: calc(26px + 0.2em);
      text-transform: uppercase;
      cursor: pointer;
      transition:
        background-color 240ms ease,
        color 240ms ease,
        border-color 240ms ease,
        transform 240ms var(--ease-luxury);
    }

    .venue-maps-btn:not(.is-disabled):hover {
      background: var(--dawa-burgundy);
      border-color: var(--dawa-burgundy);
      color: var(--dawa-ivory-light);
      transform: translateY(-1px);
    }

    .venue-maps-btn.is-disabled {
      border-color: rgba(198, 161, 109, 0.45);
      background: rgba(252, 244, 238, 0.45);
      color: var(--dawa-brown-soft);
      opacity: 0.72;
      cursor: not-allowed;
    }

    .venue-maps-note {
      margin: 10px auto 0;
      max-width: 34ch;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.78rem;
      line-height: 1.5;
      color: var(--dawa-brown-soft);
    }
  `,
})
export class WeddingVenueSection {
  readonly config = input.required<WeddingInvitationConfig>();

  protected readonly hasValidMapsUrl = computed(() => {
    const raw = this.config().venue.mapsUrl?.trim();
    return Boolean(raw && /^https?:\/\//i.test(raw));
  });
}
