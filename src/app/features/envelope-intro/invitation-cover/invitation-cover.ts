import { ChangeDetectionStrategy, Component, ElementRef, input, viewChild } from '@angular/core';
import {
  DEFAULT_INVITATION_CONFIG,
  INTRO_ASSETS_V2,
  InvitationCoverConfig,
} from '../envelope-intro.config';

@Component({
  selector: 'app-invitation-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invitation-cover.html',
  styleUrl: './invitation-cover.css',
})
export class InvitationCover {
  readonly config = input<InvitationCoverConfig>(DEFAULT_INVITATION_CONFIG);
  readonly revealed = input<boolean>(false);
  readonly reducedMotion = input<boolean>(false);

  protected readonly assets = INTRO_ASSETS_V2;

  private readonly headingRef = viewChild<ElementRef<HTMLElement>>('coverHeading');

  focusHeading(): void {
    const heading = this.headingRef()?.nativeElement;
    if (heading) {
      heading.focus({ preventScroll: true });
    }
  }
}
