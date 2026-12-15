import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-wedding-timeline-section',
  imports: [ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      #timelineSection
      class="stationery-section timeline-section"
      appScrollReveal
      aria-labelledby="timeline-heading"
    >
      <img
        class="timeline-floral timeline-floral-right"
        [src]="config().assets.pinkRose"
        alt=""
        width="172"
        height="138"
        loading="lazy"
        decoding="async"
        data-reveal-floral
        aria-hidden="true"
      />

      <div class="stationery-inner timeline-inner">
        <p class="stationery-eyebrow" data-reveal-item>
          {{ config().timeline.eyebrow }}
        </p>

        <h2
          id="timeline-heading"
          class="stationery-heading"
          data-reveal-item
          data-reveal-delay="1"
        >
          {{ config().timeline.heading }}
        </h2>

        <div class="stationery-rule" data-reveal-item data-reveal-delay="1" aria-hidden="true"></div>

        <div #timelineTrack class="timeline-track">
          <!-- Progressive vertical antique-gold spine -->
          <div class="timeline-spine" aria-hidden="true">
            <span class="timeline-spine-bg"></span>
            <span
              class="timeline-spine-fill"
              [style.transform]="'scaleY(' + lineProgress() + ')'"
            ></span>
          </div>

          <ol class="timeline-list">
            @for (event of config().timeline.events; track event.id; let idx = $index) {
              <li
                class="timeline-item"
                [class.is-even]="idx % 2 === 1"
                appScrollReveal
                [revealThreshold]="0.22"
              >
                <div class="timeline-node" data-reveal-item aria-hidden="true">
                  <span class="timeline-node-ring"></span>
                  <span class="timeline-node-dot"></span>
                </div>

                <div class="timeline-entry" data-reveal-item data-reveal-delay="1">
                  <div class="timeline-icon" aria-hidden="true">
                    @switch (event.icon) {
                      @case ('arrival') {
                        <svg viewBox="0 0 36 36" fill="none">
                          <path
                            d="M12 7h12l-1.5 8.5a4.5 4.5 0 0 1-9 0L12 7Z"
                            stroke="currentColor"
                            stroke-width="1.25"
                            stroke-linejoin="round"
                          />
                          <path
                            d="M18 19.5V29M13.5 29h9M13.2 11.5h9.6"
                            stroke="currentColor"
                            stroke-width="1.25"
                            stroke-linecap="round"
                          />
                          <circle cx="16.5" cy="9.5" r="0.8" fill="currentColor" />
                          <circle cx="19.8" cy="8.8" r="0.7" fill="currentColor" />
                        </svg>
                      }
                      @case ('ceremony') {
                        <svg viewBox="0 0 36 36" fill="none">
                          <circle
                            cx="14.5"
                            cy="20.5"
                            r="6.5"
                            stroke="currentColor"
                            stroke-width="1.25"
                          />
                          <circle
                            cx="21.5"
                            cy="20.5"
                            r="6.5"
                            stroke="currentColor"
                            stroke-width="1.25"
                          />
                          <path
                            d="M18 8.5l2 2.4-2 2.4-2-2.4 2-2.4Z"
                            stroke="currentColor"
                            stroke-width="1.15"
                            stroke-linejoin="round"
                          />
                        </svg>
                      }
                      @case ('dinner') {
                        <svg viewBox="0 0 36 36" fill="none">
                          <path
                            d="M7 23.5h22M9 23.5a9 9 0 0 1 18 0"
                            stroke="currentColor"
                            stroke-width="1.25"
                            stroke-linecap="round"
                          />
                          <circle
                            cx="18"
                            cy="12.2"
                            r="1.6"
                            stroke="currentColor"
                            stroke-width="1.15"
                          />
                          <path
                            d="M10.5 27h15"
                            stroke="currentColor"
                            stroke-width="1.1"
                            stroke-linecap="round"
                            opacity="0.7"
                          />
                        </svg>
                      }
                      @case ('dance') {
                        <svg viewBox="0 0 36 36" fill="none">
                          <path
                            d="M14 25V12l12-3v12.5"
                            stroke="currentColor"
                            stroke-width="1.25"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                          <circle
                            cx="11.5"
                            cy="25.5"
                            r="2.5"
                            stroke="currentColor"
                            stroke-width="1.25"
                          />
                          <circle
                            cx="23.5"
                            cy="22.5"
                            r="2.5"
                            stroke="currentColor"
                            stroke-width="1.25"
                          />
                          <path
                            d="M14 15.8l12-3"
                            stroke="currentColor"
                            stroke-width="1.1"
                            opacity="0.7"
                          />
                        </svg>
                      }
                      @case ('celebration') {
                        <svg viewBox="0 0 36 36" fill="none">
                          <path
                            d="M18 6v5M18 25v5M6 18h5M25 18h5M9.5 9.5l3.5 3.5M23 23l3.5 3.5M26.5 9.5L23 13M13 23l-3.5 3.5"
                            stroke="currentColor"
                            stroke-width="1.25"
                            stroke-linecap="round"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="3"
                            stroke="currentColor"
                            stroke-width="1.2"
                          />
                        </svg>
                      }
                    }
                  </div>

                  <p class="timeline-time">{{ event.time }}</p>
                  <h3 class="timeline-title">{{ event.title }}</h3>
                  @if (event.subtitle) {
                    <p class="timeline-subtitle">{{ event.subtitle }}</p>
                  }
                </div>
              </li>
            }
          </ol>
        </div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .timeline-section {
      background: linear-gradient(
        180deg,
        transparent 0%,
        rgba(232, 189, 180, 0.12) 20%,
        rgba(232, 189, 180, 0.12) 80%,
        transparent 100%
      );
    }

    .timeline-inner {
      max-width: 680px;
    }

    .timeline-floral {
      position: absolute;
      z-index: 1;
      pointer-events: none;
      opacity: 0.82;
      filter: drop-shadow(0 8px 14px rgba(87, 59, 53, 0.13));
    }

    .timeline-floral-right {
      top: clamp(28px, 6vw, 56px);
      right: clamp(-30px, -4vw, 18px);
      width: clamp(76px, 20vw, 128px);
      height: auto;
      transform: rotate(16deg);
    }

    .timeline-track {
      position: relative;
      margin-top: clamp(28px, 5dvh, 42px);
      padding-block: 8px;
    }

    .timeline-spine {
      position: absolute;
      top: 12px;
      bottom: 12px;
      left: 20px;
      width: 2px;
      transform: translateX(-50%);
      pointer-events: none;
    }

    .timeline-spine-bg,
    .timeline-spine-fill {
      position: absolute;
      inset: 0;
      border-radius: 2px;
    }

    .timeline-spine-bg {
      background: rgba(198, 161, 109, 0.24);
    }

    .timeline-spine-fill {
      background: linear-gradient(
        180deg,
        rgba(198, 161, 109, 0.92) 0%,
        rgba(112, 37, 54, 0.72) 100%
      );
      transform-origin: top center;
      transition: transform 220ms linear;
      will-change: transform;
    }

    .timeline-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: clamp(26px, 4.4dvh, 38px);
    }

    .timeline-item {
      position: relative;
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr);
      align-items: start;
      text-align: left;
    }

    .timeline-node {
      position: relative;
      grid-column: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
    }

    .timeline-node-ring {
      position: absolute;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1px solid rgba(198, 161, 109, 0.75);
      background: var(--dawa-ivory-light);
    }

    .timeline-node-dot {
      position: relative;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--dawa-burgundy);
    }

    .timeline-entry {
      grid-column: 2;
      padding: 2px 8px 6px 14px;
    }

    .timeline-icon {
      display: inline-flex;
      width: 34px;
      height: 34px;
      color: var(--dawa-gold-muted);
      margin-bottom: 6px;
    }

    .timeline-icon svg {
      width: 100%;
      height: 100%;
    }

    .timeline-time {
      margin: 0 0 4px;
      font-family: var(--font-sans);
      font-size: clamp(0.66rem, 2vw, 0.74rem);
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .timeline-title {
      margin: 0;
      font-family: var(--font-serif);
      font-size: clamp(1.12rem, 3.6vw, 1.32rem);
      font-weight: 500;
      color: var(--dawa-burgundy);
      line-height: 1.28;
    }

    .timeline-subtitle {
      margin: 5px 0 0;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: clamp(0.86rem, 2.5vw, 0.96rem);
      line-height: 1.55;
      color: var(--dawa-brown-soft);
    }

    @media (min-width: 560px) {
      .timeline-spine {
        left: 50%;
      }

      .timeline-item {
        grid-template-columns: minmax(0, 1fr) 56px minmax(0, 1fr);
      }

      .timeline-node {
        grid-column: 2;
        margin-inline: auto;
      }

      .timeline-entry {
        grid-column: 1;
        grid-row: 1;
        text-align: right;
        padding: 2px 18px 8px 8px;
      }

      .timeline-item.is-even .timeline-entry {
        grid-column: 3;
        text-align: left;
        padding: 2px 8px 8px 18px;
      }
    }

    @media (min-width: 768px) {
      .timeline-floral-right {
        right: max(18px, calc(50% - 390px));
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .timeline-spine-fill {
        transform: scaleY(1) !important;
        transition: none;
      }
    }
  `,
})
export class WeddingTimelineSection {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly config = input.required<WeddingInvitationConfig>();

  protected readonly lineProgress = signal<number>(1);

  private readonly timelineTrackRef = viewChild<ElementRef<HTMLElement>>('timelineTrack');
  private scrollListener: (() => void) | null = null;
  private rafId: number | null = null;

  constructor() {
    afterNextRender(() => {
      this.setupLineProgress();
    });

    this.destroyRef.onDestroy(() => {
      this.cleanup();
    });
  }

  private setupLineProgress(): void {
    const win = this.document.defaultView;
    if (!win) {
      this.lineProgress.set(1);
      return;
    }

    const reducedMotion =
      typeof win.matchMedia === 'function' &&
      win.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      this.lineProgress.set(1);
      return;
    }

    const updateProgress = () => {
      this.rafId = null;
      const trackEl = this.timelineTrackRef()?.nativeElement;
      if (!trackEl) {
        return;
      }

      const rect = trackEl.getBoundingClientRect();
      const viewportHeight = win.innerHeight || 800;
      const triggerY = viewportHeight * 0.72;
      const raw = (triggerY - rect.top) / Math.max(1, rect.height);
      const clamped = Math.max(0.08, Math.min(1, raw));
      this.lineProgress.set(Number(clamped.toFixed(3)));
    };

    updateProgress();

    this.scrollListener = () => {
      if (this.rafId === null) {
        this.rafId = win.requestAnimationFrame(updateProgress);
      }
    };

    win.addEventListener('scroll', this.scrollListener, { passive: true });
    win.addEventListener('resize', this.scrollListener, { passive: true });
  }

  private cleanup(): void {
    const win = this.document.defaultView;
    if (win && this.scrollListener) {
      win.removeEventListener('scroll', this.scrollListener);
      win.removeEventListener('resize', this.scrollListener);
      this.scrollListener = null;
    }
    if (win && this.rafId !== null) {
      win.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
