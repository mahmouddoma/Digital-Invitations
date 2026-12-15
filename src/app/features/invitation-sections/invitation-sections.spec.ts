import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_WEDDING_INVITATION_CONFIG,
  WeddingInvitationConfig,
} from '../../core/config/wedding-invitation.config';
import { RsvpService } from '../../core/services/rsvp.service';
import { InvitationSections } from './invitation-sections';
import { MusicControl } from './music-control/music-control';
import { RsvpSection } from './rsvp-section/rsvp-section';
import { WeddingVenueSection } from './wedding-venue/wedding-venue';

describe('InvitationSections & interactive wedding sections', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all enabled sections and hides disabled optional sections', () => {
    TestBed.configureTestingModule({
      imports: [InvitationSections],
    });

    const fixture = TestBed.createComponent(InvitationSections);
    fixture.componentRef.setInput('config', DEFAULT_WEDDING_INVITATION_CONFIG);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-wedding-message-section')).toBeTruthy();
    expect(el.querySelector('app-save-the-date-section')).toBeTruthy();
    expect(el.querySelector('app-countdown-section')).toBeTruthy();
    expect(el.querySelector('app-wedding-timeline-section')).toBeTruthy();
    expect(el.querySelector('app-wedding-venue-section')).toBeTruthy();
    expect(el.querySelector('app-dress-code-section')).toBeTruthy();
    expect(el.querySelector('app-love-story-section')).toBeTruthy();
    expect(el.querySelector('app-rsvp-section')).toBeTruthy();
    expect(el.querySelector('app-closing-section')).toBeTruthy();

    // Verify Love Story hides empty photo frames & milestones by default
    expect(el.querySelector('.story-photo-grid')).toBeNull();
    expect(el.querySelector('.story-milestones')).toBeNull();

    // Disable optional love story and dress code via config
    const customConfig: WeddingInvitationConfig = {
      ...DEFAULT_WEDDING_INVITATION_CONFIG,
      sections: {
        ...DEFAULT_WEDDING_INVITATION_CONFIG.sections,
        loveStory: false,
        dressCode: false,
      },
    };
    fixture.componentRef.setInput('config', customConfig);
    fixture.detectChanges();

    expect(el.querySelector('app-love-story-section')).toBeNull();
    expect(el.querySelector('app-dress-code-section')).toBeNull();
  });

  it('disables Google Maps action when mapsUrl is null and renders external link when configured', () => {
    TestBed.configureTestingModule({
      imports: [WeddingVenueSection],
    });

    const fixture = TestBed.createComponent(WeddingVenueSection);
    fixture.componentRef.setInput('config', DEFAULT_WEDDING_INVITATION_CONFIG);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const disabledBtn = el.querySelector('button.venue-maps-btn') as HTMLButtonElement | null;
    expect(disabledBtn).toBeTruthy();
    expect(disabledBtn?.disabled).toBe(true);
    expect(el.querySelector('a.venue-maps-btn')).toBeNull();

    const configuredVenue: WeddingInvitationConfig = {
      ...DEFAULT_WEDDING_INVITATION_CONFIG,
      venue: {
        ...DEFAULT_WEDDING_INVITATION_CONFIG.venue,
        mapsUrl: 'https://maps.google.com/?q=30.0444,31.2357',
      },
    };
    fixture.componentRef.setInput('config', configuredVenue);
    fixture.detectChanges();

    const mapsLink = el.querySelector('a.venue-maps-btn') as HTMLAnchorElement | null;
    expect(mapsLink).toBeTruthy();
    expect(mapsLink?.href).toContain('maps.google.com');
  });

  it('shows MusicControl when prelude or audio source is enabled and hides it when disabled', () => {
    TestBed.configureTestingModule({
      imports: [MusicControl],
    });

    const fixture = TestBed.createComponent(MusicControl);
    fixture.componentRef.setInput('config', {
      enabled: false,
      src: null,
      builtInPrelude: null,
      trackTitle: 'Wedding Prelude',
    });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.music-fab')).toBeNull();

    fixture.componentRef.setInput('config', DEFAULT_WEDDING_INVITATION_CONFIG.music);
    fixture.detectChanges();
    expect(el.querySelector('.music-fab')).toBeTruthy();
  });
});

describe('RsvpSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RsvpSection],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates required fields, shows explicit demo preview state on submit, and preserves values on recoverable error', async () => {
    const rsvpService = TestBed.inject(RsvpService);
    const submitSpy = vi
      .spyOn(rsvpService, 'submit')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce({
        kind: 'demo-preview',
        payload: {
          guestName: 'Nadia Karim',
          attendance: 'yes',
          guestCount: 2,
          message: 'So excited!',
          submittedAtIso: '2026-12-15T12:00:00.000Z',
        },
      });

    const fixture = TestBed.createComponent(RsvpSection);
    fixture.componentRef.setInput('config', DEFAULT_WEDDING_INVITATION_CONFIG);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    // Initially sealed with wax seal and CTA
    expect(el.querySelector('form.rsvp-form')).toBeNull();
    const revealBtn = el.querySelector('.rsvp-primary-btn') as HTMLButtonElement;
    revealBtn.click();
    fixture.detectChanges();

    // Submit empty -> accessible validation errors shown
    const form = el.querySelector('form.rsvp-form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.querySelector('#rsvp-name-error')).toBeTruthy();
    expect(el.querySelector('#rsvp-attendance-error')).toBeTruthy();
    expect(submitSpy).not.toHaveBeenCalled();

    // Fill valid fields
    const nameInput = el.querySelector('#rsvp-guest-name') as HTMLInputElement;
    nameInput.value = 'Nadia Karim';
    nameInput.dispatchEvent(new Event('input'));

    const yesRadio = el.querySelector('input[value="yes"]') as HTMLInputElement;
    yesRadio.click();
    fixture.detectChanges();

    const countInput = el.querySelector('#rsvp-guest-count') as HTMLInputElement;
    countInput.value = '2';
    countInput.dispatchEvent(new Event('input'));

    const msgInput = el.querySelector('#rsvp-message') as HTMLTextAreaElement;
    msgInput.value = 'So excited!';
    msgInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // First submit rejects -> error banner shown & entered guestName preserved
    form.dispatchEvent(new Event('submit'));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(el.querySelector('.rsvp-error-banner')).toBeTruthy();
    });
    expect((el.querySelector('#rsvp-guest-name') as HTMLInputElement).value).toBe('Nadia Karim');

    // Second submit succeeds in demo preview mode
    form.dispatchEvent(new Event('submit'));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(el.querySelector('.rsvp-confirmation')).toBeTruthy();
    });
    expect(el.textContent).toContain('Local Demo Preview');
    expect(el.textContent).toContain('Nadia Karim');
  });
});
