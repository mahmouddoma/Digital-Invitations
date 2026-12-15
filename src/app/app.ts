import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import {
  DEFAULT_WEDDING_INVITATION_CONFIG,
  WeddingInvitationConfig,
  toInvitationCoverConfig,
} from './core/config/wedding-invitation.config';
import { EnvelopeIntro } from './features/envelope-intro/envelope-intro';
import { InvitationCoverConfig } from './features/envelope-intro/envelope-intro.config';
import { InvitationSections } from './features/invitation-sections/invitation-sections';
import { MusicControl } from './features/invitation-sections/music-control/music-control';

@Component({
  selector: 'app-root',
  imports: [EnvelopeIntro, InvitationSections, MusicControl],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly weddingConfig: WeddingInvitationConfig =
    DEFAULT_WEDDING_INVITATION_CONFIG;
  protected readonly invitationConfig: InvitationCoverConfig =
    toInvitationCoverConfig(this.weddingConfig);
  protected readonly introCompleted = signal(false);

  private readonly envelopeIntroRef = viewChild(EnvelopeIntro);

  protected onIntroCompleted(): void {
    this.introCompleted.set(true);
  }

  protected onIntroReplayed(): void {
    this.introCompleted.set(false);
  }

  protected onReplayFromClosing(): void {
    this.envelopeIntroRef()?.onReplayEnvelope();
  }
}
