import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import { GoldOrnament } from '../../../shared/components/gold-ornament/gold-ornament';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-love-story-section',
  imports: [GoldOrnament, ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="stationery-section story-section"
      appScrollReveal
      (revealed)="onRevealed()"
      aria-labelledby="love-story-heading"
    >
      <div class="stationery-inner story-inner">
        <p class="stationery-eyebrow" data-reveal-item>
          {{ config().loveStory.eyebrow }}
        </p>

        <h2
          id="love-story-heading"
          class="stationery-heading"
          data-reveal-item
          data-reveal-delay="1"
        >
          {{ config().loveStory.heading }}
        </h2>

        <!-- Optional configured couple photographs (never renders empty placeholders) -->
        @if (hasPhotos()) {
          <div class="story-photo-grid" data-reveal-item data-reveal-delay="2">
            @for (photo of config().loveStory.photos; track photo.src) {
              <figure class="story-photo-frame">
                <div class="story-photo-mat">
                  <img
                    class="story-photo-img"
                    [src]="photo.src"
                    [alt]="photo.alt"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                @if (photo.caption) {
                  <figcaption class="story-photo-caption">{{ photo.caption }}</figcaption>
                }
              </figure>
            }
          </div>
        } @else {
          <!-- Decorative stationery arched bookplate for text-only demo state -->
          <div class="story-bookplate" data-reveal-item data-reveal-delay="2" aria-hidden="true">
            <div class="bookplate-arch">
              <img
                class="bookplate-art"
                [src]="config().assets.romanticArch"
                alt=""
                width="360"
                height="480"
                loading="lazy"
                decoding="async"
              />
              <div class="bookplate-wash"></div>
              <span class="bookplate-monogram">{{ config().couple.initials }}</span>
            </div>
          </div>
        }

        @if (config().loveStory.quote) {
          <blockquote class="story-quote" data-reveal-item data-reveal-delay="3">
            {{ config().loveStory.quote }}
          </blockquote>
        }

        <div class="story-ornament" data-reveal-item data-reveal-delay="3">
          <app-gold-ornament [compact]="true" [drawn]="isRevealed()" />
        </div>

        <p class="stationery-body story-message" data-reveal-item data-reveal-delay="4">
          {{ config().loveStory.message }}
        </p>

        <!-- Optional configured relationship milestones (hidden when not supplied) -->
        @if (hasMilestones()) {
          <ol class="story-milestones" data-reveal-item data-reveal-delay="4">
            @for (milestone of config().loveStory.milestones; track milestone.id) {
              <li class="milestone-item">
                <span class="milestone-date">{{ milestone.date }}</span>
                <h3 class="milestone-title">{{ milestone.title }}</h3>
                <p class="milestone-copy">{{ milestone.description }}</p>
              </li>
            }
          </ol>
        }
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .story-inner {
      max-width: 600px;
    }

    .story-bookplate {
      display: flex;
      justify-content: center;
      margin: clamp(24px, 4.4dvh, 36px) auto 24px;
    }

    .bookplate-arch {
      position: relative;
      width: clamp(192px, 52vw, 248px);
      aspect-ratio: 3 / 4;
      padding: 7px;
      border-radius: 140px 140px 4px 4px;
      border: 1px solid rgba(198, 161, 109, 0.62);
      background: rgba(252, 244, 238, 0.72);
      box-shadow: 0 16px 34px -18px rgba(87, 59, 53, 0.34);
    }

    .bookplate-art {
      width: 100%;
      height: 100%;
      border-radius: 132px 132px 2px 2px;
      object-fit: cover;
      opacity: 0.92;
    }

    .bookplate-wash {
      position: absolute;
      inset: 7px;
      border-radius: 132px 132px 2px 2px;
      background: linear-gradient(
        180deg,
        transparent 52%,
        rgba(87, 45, 38, 0.34) 100%
      );
      pointer-events: none;
    }

    .bookplate-monogram {
      position: absolute;
      left: 50%;
      bottom: 18px;
      transform: translateX(-50%);
      padding: 4px 14px;
      border: 1px solid rgba(247, 232, 221, 0.72);
      background: rgba(112, 37, 54, 0.78);
      font-family: var(--font-serif);
      font-size: 0.78rem;
      letter-spacing: 0.28em;
      padding-inline-start: calc(14px + 0.28em);
      color: var(--dawa-ivory-light);
    }

    .story-photo-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin: clamp(24px, 4.4dvh, 36px) 0 26px;
    }

    .story-photo-frame {
      margin: 0;
    }

    .story-photo-mat {
      padding: 8px;
      border: 1px solid rgba(198, 161, 109, 0.56);
      background: rgba(252, 244, 238, 0.8);
    }

    .story-photo-img {
      width: 100%;
      aspect-ratio: 4 / 5;
      object-fit: cover;
    }

    .story-photo-caption {
      margin-top: 8px;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.84rem;
      color: var(--dawa-brown-soft);
    }

    .story-quote {
      margin: 0 auto;
      max-width: 34ch;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: clamp(1.06rem, 3.4vw, 1.24rem);
      line-height: 1.62;
      color: var(--dawa-burgundy);
    }

    .story-ornament {
      margin: 18px auto;
    }

    .story-message {
      max-width: 44ch;
    }

    .story-milestones {
      list-style: none;
      margin: 34px auto 0;
      padding: 0;
      max-width: 460px;
      display: flex;
      flex-direction: column;
      gap: 22px;
      border-top: 1px solid rgba(198, 161, 109, 0.42);
      padding-top: 24px;
    }

    .milestone-date {
      display: block;
      font-family: var(--font-sans);
      font-size: 0.64rem;
      font-weight: 500;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .milestone-title {
      margin: 4px 0 6px;
      font-family: var(--font-serif);
      font-size: 1.12rem;
      font-weight: 500;
      color: var(--dawa-burgundy);
    }

    .milestone-copy {
      margin: 0;
      font-family: var(--font-serif);
      font-size: 0.94rem;
      line-height: 1.66;
      color: var(--dawa-brown);
    }
  `,
})
export class LoveStorySection {
  readonly config = input.required<WeddingInvitationConfig>();
  protected readonly isRevealed = signal(false);

  protected readonly hasPhotos = computed(
    () => this.config().loveStory.photos.length > 0,
  );
  protected readonly hasMilestones = computed(
    () => this.config().loveStory.milestones.length > 0,
  );

  protected onRevealed(): void {
    this.isRevealed.set(true);
  }
}
