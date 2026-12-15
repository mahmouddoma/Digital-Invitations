import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EnvelopeIntro } from './envelope-intro';
import { TIMELINE_MS } from './envelope-animation.controller';
import { DEFAULT_INVITATION_CONFIG } from './envelope-intro.config';

describe('EnvelopeIntro', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [EnvelopeIntro],
    }).compileComponents();
  });

  afterEach(() => {
    document.documentElement.classList.remove('intro-scroll-locked');
    document.body.classList.remove('intro-scroll-locked');
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('starts in idle state with accessible trigger and scroll lock', () => {
    const fixture = TestBed.createComponent(EnvelopeIntro);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.state()).toBe('idle');
    expect(document.body.classList.contains('intro-scroll-locked')).toBe(true);

    const trigger = fixture.nativeElement.querySelector(
      '.envelope-trigger',
    ) as HTMLButtonElement | null;
    expect(trigger).toBeTruthy();
    expect(trigger?.getAttribute('aria-label')).toContain(
      `${DEFAULT_INVITATION_CONFIG.partnerOne} and ${DEFAULT_INVITATION_CONFIG.partnerTwo}`,
    );
  });

  it('transitions idle -> opening -> revealing -> completed, swaps z-layers, prevents duplicate triggers, and supports replay', () => {
    const fixture = TestBed.createComponent(EnvelopeIntro);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.assetsReady.set(true);
    fixture.detectChanges();

    let completedCount = 0;
    component.completed.subscribe(() => {
      completedCount += 1;
    });

    // Trigger rapid repeated activations
    component.onOpenEnvelope();
    component.onOpenEnvelope();
    component.onOpenEnvelope();
    fixture.detectChanges();

    expect(component.state()).toBe('opening');
    expect(component.isFlapBehindCard()).toBe(false);
    expect(component.isCardAbovePocket()).toBe(false);

    vi.advanceTimersByTime(TIMELINE_MS.flapMidpoint);
    expect(component.isFlapBehindCard()).toBe(true);

    vi.advanceTimersByTime(TIMELINE_MS.cardRevealStart - TIMELINE_MS.flapMidpoint);
    expect(component.state()).toBe('revealing');

    vi.advanceTimersByTime(TIMELINE_MS.cardClearPocket - TIMELINE_MS.cardRevealStart);
    expect(component.isCardAbovePocket()).toBe(true);

    vi.advanceTimersByTime(TIMELINE_MS.totalDuration - TIMELINE_MS.cardClearPocket);
    expect(component.state()).toBe('completed');
    expect(completedCount).toBe(1);
    expect(document.body.classList.contains('intro-scroll-locked')).toBe(false);

    // Replay resets to idle cleanly
    component.onReplayEnvelope();
    fixture.detectChanges();
    expect(component.state()).toBe('idle');
    expect(component.isFlapBehindCard()).toBe(false);
    expect(component.isCardAbovePocket()).toBe(false);
    expect(document.body.classList.contains('intro-scroll-locked')).toBe(true);
  });

  it('supports simplified reveal when prefers-reduced-motion is enabled', () => {
    const fixture = TestBed.createComponent(EnvelopeIntro);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.assetsReady.set(true);
    component.reducedMotion.set(true);
    fixture.detectChanges();

    let completedCount = 0;
    component.completed.subscribe(() => {
      completedCount += 1;
    });

    component.onOpenEnvelope();
    expect(component.state()).toBe('opening');

    vi.advanceTimersByTime(TIMELINE_MS.reducedMotionDuration);
    expect(component.state()).toBe('completed');
    expect(completedCount).toBe(1);
  });

  it('cleans up scroll lock and timers on destroy without emitting completed', () => {
    const fixture = TestBed.createComponent(EnvelopeIntro);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.assetsReady.set(true);
    fixture.detectChanges();

    let completedCount = 0;
    component.completed.subscribe(() => {
      completedCount += 1;
    });

    component.onOpenEnvelope();
    fixture.destroy();

    vi.advanceTimersByTime(TIMELINE_MS.totalDuration + 500);
    expect(completedCount).toBe(0);
    expect(document.body.classList.contains('intro-scroll-locked')).toBe(false);
  });
});
