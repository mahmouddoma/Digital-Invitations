import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { WeddingInvitationConfig } from '../../core/config/wedding-invitation.config';
import { ClosingSection } from './closing-section/closing-section';
import { CountdownSection } from './countdown/countdown';
import { DressCodeSection } from './dress-code/dress-code';
import { LoveStorySection } from './love-story/love-story';
import { RsvpSection } from './rsvp-section/rsvp-section';
import { SaveTheDateSection } from './save-the-date/save-the-date';
import { WeddingMessageSection } from './wedding-message/wedding-message';
import { WeddingTimelineSection } from './wedding-timeline/wedding-timeline';
import { WeddingVenueSection } from './wedding-venue/wedding-venue';

@Component({
  selector: 'app-invitation-sections',
  imports: [
    WeddingMessageSection,
    SaveTheDateSection,
    CountdownSection,
    WeddingTimelineSection,
    WeddingVenueSection,
    DressCodeSection,
    LoveStorySection,
    RsvpSection,
    ClosingSection,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="stationery-collection"
      [style.--ivory-paper-url]="'url(' + config().assets.ivoryPaper + ')'"
      [style.--blush-paper-url]="'url(' + config().assets.blushPaperTexture + ')'"
    >
      <div class="stationery-paper-layer" aria-hidden="true"></div>
      <div class="stationery-grain-layer" aria-hidden="true"></div>
      <div class="stationery-editorial-rails" aria-hidden="true"></div>

      <div class="stationery-flow">
        @if (config().sections.weddingMessage) {
          <app-wedding-message-section [config]="config()" />
        }

        @if (config().sections.saveTheDate) {
          <app-save-the-date-section [config]="config()" />
        }

        @if (config().sections.countdown) {
          <app-countdown-section [config]="config()" />
        }

        @if (config().sections.timeline) {
          <app-wedding-timeline-section [config]="config()" />
        }

        @if (config().sections.venue) {
          <app-wedding-venue-section [config]="config()" />
        }

        @if (config().sections.dressCode) {
          <app-dress-code-section [config]="config()" />
        }

        @if (config().sections.loveStory) {
          <app-love-story-section [config]="config()" />
        }

        @if (config().sections.rsvp) {
          <app-rsvp-section [config]="config()" />
        }

        @if (config().sections.closing) {
          <app-closing-section
            [config]="config()"
            (replayRequested)="replayRequested.emit()"
          />
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .stationery-collection {
      position: relative;
      width: 100%;
      background-color: var(--dawa-ivory);
      isolation: isolate;
      overflow-x: clip;
    }

    .stationery-paper-layer {
      position: absolute;
      inset: 0;
      z-index: 0;
      background-image: var(--ivory-paper-url);
      background-repeat: repeat-y;
      background-size: 100% auto;
      background-position: top center;
      opacity: 0.9;
      pointer-events: none;
    }

    .stationery-grain-layer {
      position: absolute;
      inset: 0;
      z-index: 0;
      background-image: var(--blush-paper-url);
      background-repeat: repeat-y;
      background-size: 100% auto;
      background-position: top center;
      opacity: 0.1;
      mix-blend-mode: multiply;
      pointer-events: none;
    }

    /* Subtle antique-gold stationery side hairlines on desktop screens */
    .stationery-editorial-rails {
      display: none;
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: min(820px, calc(100% - 48px));
      transform: translateX(-50%);
      border-inline: 1px solid rgba(198, 161, 109, 0.28);
      pointer-events: none;
      z-index: 1;
    }

    .stationery-flow {
      position: relative;
      z-index: 2;
      width: 100%;
    }

    @media (min-width: 900px) {
      .stationery-editorial-rails {
        display: block;
      }

      .stationery-paper-layer,
      .stationery-grain-layer {
        background-size: 960px auto;
        background-repeat: repeat;
      }
    }
  `,
})
export class InvitationSections {
  readonly config = input.required<WeddingInvitationConfig>();
  readonly replayRequested = output<void>();
}
