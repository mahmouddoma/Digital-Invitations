import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import {
  buildMonthCalendar,
  generateWeddingIcsContent,
  triggerIcsDownload,
} from '../../../core/utils/calendar-ics.util';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-save-the-date-section',
  imports: [ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="stationery-section save-date-section"
      appScrollReveal
      (revealed)="onRevealed()"
      aria-labelledby="save-the-date-heading"
    >
      <div class="stationery-inner save-date-inner">
        <p class="stationery-eyebrow" data-reveal-item>
          {{ config().saveTheDate.eyebrow }}
        </p>

        <h2
          id="save-the-date-heading"
          class="stationery-heading"
          data-reveal-item
          data-reveal-delay="1"
        >
          {{ config().saveTheDate.heading }}
        </h2>

        <p class="save-date-full" data-reveal-item data-reveal-delay="2">
          {{ config().event.fullDateDisplay }}
        </p>

        <!-- Editorial Stationery Monthly Calendar -->
        <div
          class="calendar-sheet"
          [class.is-heart-animated]="isRevealed()"
          data-reveal-item
          data-reveal-delay="3"
          role="region"
          [attr.aria-label]="calendarAriaLabel()"
        >
          <div class="calendar-month-bar">
            <span class="calendar-month-rule" aria-hidden="true"></span>
            <h3 class="calendar-month-title">
              {{ calendar().monthLabel }}
              <span class="calendar-year">{{ calendar().year }}</span>
            </h3>
            <span class="calendar-month-rule" aria-hidden="true"></span>
          </div>

          <div class="calendar-grid calendar-weekdays" aria-hidden="true">
            @for (weekday of calendar().weekdayLabels; track weekday) {
              <span class="weekday-cell">{{ weekday }}</span>
            }
          </div>

          <div class="calendar-grid calendar-days">
            @for (cell of calendar().cells; track cell.key) {
              @if (cell.dayNumber !== null) {
                <span
                  class="day-cell"
                  [class.is-wedding-day]="cell.isWeddingDay"
                  [attr.aria-label]="cell.ariaLabel"
                  [attr.aria-current]="cell.isWeddingDay ? 'date' : null"
                >
                  @if (cell.isWeddingDay) {
                    <svg
                      class="wedding-heart-ring"
                      viewBox="0 0 46 44"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        class="heart-stroke"
                        d="M23 39.2 C 14.2 33.4, 5.4 25.8, 5.4 16.4 C 5.4 10.2, 10.2 5.8, 15.8 5.8 C 19.3 5.8, 21.8 7.8, 23 10.4 C 24.2 7.8, 26.7 5.8, 30.2 5.8 C 35.8 5.8, 40.6 10.2, 40.6 16.4 C 40.6 25.8, 31.8 33.4, 23 39.2 Z"
                        stroke="#702536"
                        stroke-width="1.65"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        fill="rgba(112, 37, 54, 0.08)"
                      />
                    </svg>
                  }
                  <span class="day-number">{{ cell.dayNumber }}</span>
                </span>
              } @else {
                <span class="day-cell day-cell-empty" aria-hidden="true"></span>
              }
            }
          </div>

          <p class="calendar-time-note">
            {{ config().event.timeDisplay }} &middot; {{ config().event.timezoneLabel }}
          </p>
        </div>

        <div class="calendar-action-wrap" data-reveal-item data-reveal-delay="4">
          <button
            type="button"
            class="calendar-download-btn"
            (click)="onDownloadCalendar()"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="3.5"
                y="5"
                width="17"
                height="15.5"
                rx="1.5"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <path
                d="M3.5 9.5h17M8 3v3.5M16 3v3.5M12 12.5v4.5M9.75 14.75h4.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
            <span>{{
              downloaded()
                ? config().saveTheDate.downloadedLabel
                : config().saveTheDate.addToCalendarLabel
            }}</span>
          </button>

          <span class="sr-only" role="status" aria-live="polite">
            @if (downloaded()) {
              Wedding calendar invitation file downloaded.
            }
          </span>
        </div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .save-date-section {
      background: linear-gradient(
        180deg,
        transparent 0%,
        rgba(232, 189, 180, 0.14) 24%,
        rgba(232, 189, 180, 0.14) 76%,
        transparent 100%
      );
    }

    .save-date-inner {
      max-width: 440px;
    }

    .save-date-full {
      margin: 12px 0 30px;
      font-family: var(--font-serif);
      font-size: clamp(0.92rem, 2.9vw, 1.06rem);
      font-weight: 500;
      letter-spacing: 0.18em;
      padding-inline-start: 0.18em;
      text-transform: uppercase;
      color: var(--dawa-brown);
    }

    .calendar-sheet {
      position: relative;
      padding: clamp(22px, 5vw, 32px) clamp(14px, 4vw, 28px);
      border-top: 1px solid rgba(198, 161, 109, 0.55);
      border-bottom: 1px solid rgba(198, 161, 109, 0.55);
      background: rgba(252, 244, 238, 0.56);
    }

    .calendar-month-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      margin-bottom: 20px;
    }

    .calendar-month-rule {
      flex: 1;
      max-width: 56px;
      height: 1px;
      background: rgba(198, 161, 109, 0.5);
    }

    .calendar-month-title {
      margin: 0;
      font-family: var(--font-serif);
      font-size: clamp(1rem, 3.2vw, 1.18rem);
      font-weight: 500;
      letter-spacing: 0.24em;
      padding-inline-start: 0.24em;
      text-transform: uppercase;
      color: var(--dawa-burgundy);
    }

    .calendar-year {
      font-weight: 400;
      color: var(--dawa-gold-muted);
      margin-inline-start: 0.2em;
    }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 4px 2px;
      align-items: center;
    }

    .calendar-weekdays {
      padding-bottom: 10px;
      margin-bottom: 8px;
      border-bottom: 1px solid rgba(198, 161, 109, 0.32);
    }

    .weekday-cell {
      font-family: var(--font-sans);
      font-size: clamp(0.6rem, 1.9vw, 0.68rem);
      font-weight: 500;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .day-cell {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: clamp(36px, 9.2vw, 44px);
      font-family: var(--font-serif);
      font-size: clamp(0.88rem, 2.7vw, 0.98rem);
      font-variant-numeric: tabular-nums;
      color: var(--dawa-brown);
    }

    .day-cell.is-wedding-day {
      font-weight: 600;
      color: var(--dawa-burgundy);
    }

    .day-number {
      position: relative;
      z-index: 2;
    }

    .wedding-heart-ring {
      position: absolute;
      inset: 50% auto auto 50%;
      width: clamp(38px, 9.6vw, 44px);
      height: clamp(36px, 9.2vw, 42px);
      transform: translate(-50%, -48%);
      z-index: 1;
      pointer-events: none;
    }

    .heart-stroke {
      stroke-dasharray: 120;
      stroke-dashoffset: 120;
      transition: stroke-dashoffset 1050ms var(--ease-luxury) 280ms;
    }

    .calendar-sheet.is-heart-animated .heart-stroke {
      stroke-dashoffset: 0;
    }

    .calendar-sheet.is-heart-animated .day-cell.is-wedding-day .day-number {
      animation: wedding-day-bloom 680ms var(--ease-luxury) 520ms both;
    }

    .calendar-time-note {
      margin: 18px 0 0;
      font-family: var(--font-sans);
      font-size: clamp(0.64rem, 2vw, 0.72rem);
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--dawa-brown-soft);
    }

    .calendar-action-wrap {
      margin-top: 28px;
    }

    .calendar-download-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      min-height: 46px;
      padding: 12px 26px;
      border: 1px solid rgba(112, 37, 54, 0.48);
      background: rgba(252, 244, 238, 0.78);
      color: var(--dawa-burgundy);
      font-family: var(--font-sans);
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.22em;
      padding-inline-start: calc(26px + 0.22em);
      text-transform: uppercase;
      cursor: pointer;
      transition:
        background-color 240ms ease,
        color 240ms ease,
        border-color 240ms ease,
        transform 240ms var(--ease-luxury);
    }

    .calendar-download-btn:hover {
      background: var(--dawa-burgundy);
      border-color: var(--dawa-burgundy);
      color: var(--dawa-ivory-light);
      transform: translateY(-1px);
    }

    .calendar-download-btn:active {
      transform: translateY(0) scale(0.98);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    @keyframes wedding-day-bloom {
      0% {
        transform: scale(0.92);
      }
      55% {
        transform: scale(1.12);
      }
      100% {
        transform: scale(1);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .heart-stroke {
        stroke-dashoffset: 0;
        transition: none;
      }

      .calendar-sheet.is-heart-animated .day-cell.is-wedding-day .day-number {
        animation: none;
      }
    }
  `,
})
export class SaveTheDateSection {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly config = input.required<WeddingInvitationConfig>();

  protected readonly isRevealed = signal(false);
  protected readonly downloaded = signal(false);

  protected readonly calendar = computed(() =>
    buildMonthCalendar(
      this.config().event.isoStart,
      this.config().saveTheDate.weekStartsOn,
    ),
  );

  protected readonly calendarAriaLabel = computed(() => {
    const model = this.calendar();
    return `${model.monthLabel} ${model.year} calendar highlighting wedding day ${model.weddingDay}`;
  });

  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.resetTimer !== null) {
        clearTimeout(this.resetTimer);
        this.resetTimer = null;
      }
    });
  }

  protected onRevealed(): void {
    this.isRevealed.set(true);
  }

  protected onDownloadCalendar(): void {
    const cfg = this.config();
    const ics = generateWeddingIcsContent(cfg.event, cfg.venue);
    const slug = `${cfg.couple.partnerOne}-${cfg.couple.partnerTwo}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');

    const didDownload = triggerIcsDownload(
      this.document,
      `${slug}-wedding.ics`,
      ics,
    );

    if (didDownload) {
      this.downloaded.set(true);
      if (this.resetTimer !== null) {
        clearTimeout(this.resetTimer);
      }
      this.resetTimer = setTimeout(() => {
        this.downloaded.set(false);
        this.resetTimer = null;
      }, 3600);
    }
  }
}
