import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import {
  CountdownSnapshot,
  calculateCountdown,
  padCountdownUnit,
} from '../../../core/utils/countdown.util';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-countdown-section',
  imports: [ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="stationery-section countdown-section"
      appScrollReveal
      aria-labelledby="countdown-heading"
    >
      <div class="stationery-inner countdown-inner">
        <p class="stationery-eyebrow" data-reveal-item>
          {{ config().countdown.eyebrow }}
        </p>

        <h2
          id="countdown-heading"
          class="stationery-heading"
          data-reveal-item
          data-reveal-delay="1"
        >
          {{ config().countdown.heading }}
        </h2>

        <!-- Single delicate heirloom ornamental frame (no dashboard cards) -->
        <div class="countdown-heirloom-frame" data-reveal-item data-reveal-delay="2">
          <svg
            class="frame-filigree"
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 24,8 H 576 Q 584,18 592,24 V 196 Q 584,202 576,212 H 24 Q 16,202 8,196 V 24 Q 16,18 24,8 Z"
              stroke="#C6A16D"
              stroke-width="1.2"
              opacity="0.72"
            />
            <path
              d="M 30,15 H 570 Q 577,23 585,29 V 191 Q 577,197 570,205 H 30 Q 23,197 15,191 V 29 Q 23,23 30,15 Z"
              stroke="#C6A16D"
              stroke-width="0.65"
              opacity="0.48"
            />
          </svg>

          @if (!snapshot().isCompleted) {
            <div
              class="countdown-grid"
              role="timer"
              [attr.aria-label]="timerAriaLabel()"
            >
              <div class="countdown-unit">
                <span class="countdown-value">{{ formattedDays() }}</span>
                <span class="countdown-label">{{ config().countdown.unitLabels.days }}</span>
              </div>

              <span class="countdown-separator" aria-hidden="true">&diams;</span>

              <div class="countdown-unit">
                <span class="countdown-value">{{ formattedHours() }}</span>
                <span class="countdown-label">{{ config().countdown.unitLabels.hours }}</span>
              </div>

              <span class="countdown-separator" aria-hidden="true">&diams;</span>

              <div class="countdown-unit">
                <span class="countdown-value">{{ formattedMinutes() }}</span>
                <span class="countdown-label">{{ config().countdown.unitLabels.minutes }}</span>
              </div>

              <span class="countdown-separator" aria-hidden="true">&diams;</span>

              <div class="countdown-unit">
                <span class="countdown-value">{{ formattedSeconds() }}</span>
                <span class="countdown-label">{{ config().countdown.unitLabels.seconds }}</span>
              </div>
            </div>

            <p class="countdown-timezone">
              {{ config().event.fullDateDisplay }} &middot; {{ config().event.timezoneLabel }}
            </p>
          } @else {
            <div class="countdown-completed" role="status" aria-live="polite">
              <p class="completed-title">{{ config().countdown.completedTitle }}</p>
              <p class="completed-copy">{{ config().countdown.completedMessage }}</p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .countdown-inner {
      max-width: 620px;
    }

    .countdown-heirloom-frame {
      position: relative;
      margin-top: clamp(24px, 4dvh, 36px);
      padding: clamp(30px, 6vw, 48px) clamp(18px, 4.5vw, 44px);
      background: radial-gradient(
        ellipse 82% 76% at 50% 50%,
        rgba(252, 244, 238, 0.72) 0%,
        rgba(247, 232, 221, 0.24) 100%
      );
    }

    .frame-filigree {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .countdown-grid {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1fr auto 1fr auto 1fr auto 1fr;
      align-items: center;
      gap: clamp(4px, 1.6vw, 14px);
    }

    .countdown-unit {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .countdown-value {
      font-family: var(--font-serif);
      font-weight: 400;
      font-size: clamp(1.72rem, 6.8vw, 3.05rem);
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: var(--dawa-burgundy);
      letter-spacing: 0.02em;
    }

    .countdown-label {
      font-family: var(--font-sans);
      font-size: clamp(0.56rem, 1.75vw, 0.68rem);
      font-weight: 500;
      letter-spacing: 0.2em;
      padding-inline-start: 0.2em;
      text-transform: uppercase;
      color: var(--dawa-brown-soft);
    }

    .countdown-separator {
      font-size: clamp(0.45rem, 1.4vw, 0.62rem);
      color: var(--dawa-gold);
      transform: translateY(-8px);
      opacity: 0.78;
    }

    .countdown-timezone {
      position: relative;
      z-index: 2;
      margin: clamp(18px, 3dvh, 24px) 0 0;
      font-family: var(--font-sans);
      font-size: clamp(0.6rem, 1.8vw, 0.68rem);
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .countdown-completed {
      position: relative;
      z-index: 2;
      padding-block: 8px;
    }

    .completed-title {
      margin: 0 0 10px;
      font-family: var(--font-serif);
      font-size: clamp(1.35rem, 4.4vw, 1.75rem);
      font-weight: 500;
      color: var(--dawa-burgundy);
    }

    .completed-copy {
      margin: 0 auto;
      max-width: 38ch;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: clamp(0.95rem, 2.8vw, 1.06rem);
      line-height: 1.7;
      color: var(--dawa-brown);
    }
  `,
})
export class CountdownSection {
  private readonly destroyRef = inject(DestroyRef);

  readonly config = input.required<WeddingInvitationConfig>();

  private readonly nowMs = signal<number>(Date.now());
  private intervalId: ReturnType<typeof setInterval> | null = null;

  protected readonly targetMs = computed(() =>
    Date.parse(this.config().event.isoStart),
  );

  protected readonly snapshot = computed<CountdownSnapshot>(() =>
    calculateCountdown(this.targetMs(), this.nowMs()),
  );

  protected readonly formattedDays = computed(() =>
    padCountdownUnit(this.snapshot().days, 2),
  );
  protected readonly formattedHours = computed(() =>
    padCountdownUnit(this.snapshot().hours, 2),
  );
  protected readonly formattedMinutes = computed(() =>
    padCountdownUnit(this.snapshot().minutes, 2),
  );
  protected readonly formattedSeconds = computed(() =>
    padCountdownUnit(this.snapshot().seconds, 2),
  );

  protected readonly timerAriaLabel = computed(() => {
    const s = this.snapshot();
    return `${s.days} days, ${s.hours} hours, ${s.minutes} minutes, and ${s.seconds} seconds until the wedding`;
  });

  constructor() {
    afterNextRender(() => {
      this.startTicker();
    });

    this.destroyRef.onDestroy(() => {
      this.stopTicker();
    });
  }

  private startTicker(): void {
    this.stopTicker();
    this.tick();

    if (this.snapshot().isCompleted) {
      return;
    }

    this.intervalId = setInterval(() => {
      this.tick();
      if (this.snapshot().isCompleted) {
        this.stopTicker();
      }
    }, 1000);
  }

  private tick(): void {
    this.nowMs.set(Date.now());
  }

  private stopTicker(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
