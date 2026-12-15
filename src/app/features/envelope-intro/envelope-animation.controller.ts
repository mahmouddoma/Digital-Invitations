import gsap from 'gsap';
import { EnvelopeIntroState } from './envelope-intro.config';

export interface EnvelopeAnimationTargets {
  readonly introBackdrop: HTMLElement;
  readonly brandMark: HTMLElement;
  readonly envelopeStage: HTMLElement;
  readonly envelopeTilt: HTMLElement;
  readonly envelopeGroundShadow: HTMLElement;
  readonly flapOpenGroundShadow: HTMLElement;
  readonly envBack: HTMLElement;
  readonly envPocket: HTMLElement;
  readonly envFlapWrapper: HTMLElement;
  readonly flapRotator: HTMLElement;
  readonly flapCastShadow: HTMLElement;
  readonly flapOuterShade: HTMLElement;
  readonly flapInnerShade: HTMLElement;
  readonly flapLightSheen: HTMLElement;
  readonly pocketInnerShadow: HTMLElement;
  readonly waxSeal: HTMLElement;
  readonly waxSealShadow: HTMLElement;
  readonly waxSealGlint: HTMLElement;
  readonly interactionHint: HTMLElement;
  readonly cardSlot: HTMLElement;
  readonly cardSheet: HTMLElement;
  readonly cardSheen: HTMLElement;
  readonly petalOne: HTMLElement;
  readonly petalTwo: HTMLElement;
  readonly petalThree: HTMLElement;
  readonly coverStage: HTMLElement;
}

export interface EnvelopeAnimationCallbacks {
  readonly onStateChange: (state: EnvelopeIntroState) => void;
  readonly onFlapMidpoint: () => void;
  readonly onCardClearPocket: () => void;
  readonly onCompleted: () => void;
  readonly onSealRelease?: () => void;
  readonly onFlapUnfold?: () => void;
  readonly onCardSlide?: () => void;
}

export interface PlayOptions {
  readonly startFlapAngle?: number;
}

export const TIMELINE_MS = {
  pressEnd: 200,
  sealReleaseEnd: 420,
  flapStart: 300,
  flapMidpoint: 790,
  flapEnd: 1280,
  cardRevealStart: 1580,
  cardClearPocket: 2140,
  cardRevealEnd: 2840,
  transitionStart: 2860,
  totalDuration: 3740,
  reducedMotionDuration: 520,
} as const;

interface PointerQuickSetters {
  readonly tiltRotateX: gsap.QuickToFunc;
  readonly tiltRotateY: gsap.QuickToFunc;
  readonly shadowX: gsap.QuickToFunc;
  readonly shadowY: gsap.QuickToFunc;
  readonly sealX: gsap.QuickToFunc;
  readonly sealY: gsap.QuickToFunc;
  readonly flapLightSheen: HTMLElement;
}

export class EnvelopeAnimationController {
  private idleContext: gsap.Context | null = null;
  private playTimeline: gsap.core.Timeline | null = null;
  private pointerSetters: PointerQuickSetters | null = null;
  private activeTimers: Array<ReturnType<typeof setTimeout>> = [];
  private started = false;
  private destroyed = false;

  get hasStarted(): boolean {
    return this.started;
  }

  startIdle(targets: EnvelopeAnimationTargets, reducedMotion: boolean): void {
    if (this.destroyed || this.started) {
      return;
    }

    this.killIdle();

    if (reducedMotion) {
      gsap.set([targets.petalOne, targets.petalTwo], { opacity: 0.48 });
      gsap.set(targets.petalThree, { opacity: 0.28 });
      return;
    }

    this.idleContext = gsap.context(() => {
      // Subtle tactile breath on the sculpted burgundy wax seal
      gsap.to(targets.waxSeal, {
        scale: 1.022,
        duration: 2.3,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      // Morning-light shimmer across the wax seal surface
      gsap.fromTo(
        targets.waxSealGlint,
        { opacity: 0.2, rotation: -12 },
        {
          opacity: 0.56,
          rotation: 12,
          duration: 2.8,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        },
      );

      // Whisper-quiet hint breathing
      gsap.fromTo(
        targets.interactionHint,
        { opacity: 0.66 },
        {
          opacity: 1,
          duration: 2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        },
      );

      // Ambient blush rose petals resting softly on the linen margins & macro foreground
      gsap.to(targets.petalOne, {
        opacity: 0.72,
        duration: 0.9,
        ease: 'power2.out',
      });
      gsap.to(targets.petalOne, {
        y: -7,
        x: 5,
        rotation: -22,
        duration: 4.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      gsap.to(targets.petalTwo, {
        opacity: 0.68,
        duration: 1.05,
        delay: 0.14,
        ease: 'power2.out',
      });
      gsap.to(targets.petalTwo, {
        y: 6,
        x: -5,
        rotation: 30,
        duration: 5.1,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      gsap.to(targets.petalThree, {
        opacity: 0.42,
        duration: 1.2,
        delay: 0.22,
        ease: 'power2.out',
      });
      gsap.to(targets.petalThree, {
        y: -9,
        x: 7,
        rotation: 118,
        duration: 5.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    });

    // Smooth GPU-driven 3D pointer & gyroscope tilt setters
    this.pointerSetters = {
      tiltRotateX: gsap.quickTo(targets.envelopeTilt, 'rotationX', {
        duration: 0.52,
        ease: 'power3.out',
      }),
      tiltRotateY: gsap.quickTo(targets.envelopeTilt, 'rotationY', {
        duration: 0.52,
        ease: 'power3.out',
      }),
      shadowX: gsap.quickTo(targets.envelopeGroundShadow, 'x', {
        duration: 0.52,
        ease: 'power3.out',
      }),
      shadowY: gsap.quickTo(targets.envelopeGroundShadow, 'y', {
        duration: 0.52,
        ease: 'power3.out',
      }),
      sealX: gsap.quickTo(targets.waxSeal, 'x', {
        duration: 0.42,
        ease: 'power3.out',
      }),
      sealY: gsap.quickTo(targets.waxSeal, 'y', {
        duration: 0.42,
        ease: 'power3.out',
      }),
      flapLightSheen: targets.flapLightSheen,
    };
  }

  updatePointerTilt(normalizedX: number, normalizedY: number): void {
    if (this.destroyed || this.started || !this.pointerSetters) {
      return;
    }

    const nx = Math.max(-1, Math.min(1, normalizedX));
    const ny = Math.max(-1, Math.min(1, normalizedY));

    this.pointerSetters.tiltRotateY(nx * 5.8);
    this.pointerSetters.tiltRotateX(-ny * 4.4);
    this.pointerSetters.shadowX(11 - nx * 13);
    this.pointerSetters.shadowY(21 - ny * 11);
    this.pointerSetters.sealX(nx * 2.2);
    this.pointerSetters.sealY(ny * 1.6);

    const sheenX = 36 + nx * 26;
    const sheenY = 28 + ny * 22;
    this.pointerSetters.flapLightSheen.style.setProperty('--sheen-x', `${sheenX.toFixed(1)}%`);
    this.pointerSetters.flapLightSheen.style.setProperty('--sheen-y', `${sheenY.toFixed(1)}%`);
  }

  resetPointerTilt(): void {
    if (this.destroyed || this.started || !this.pointerSetters) {
      return;
    }

    this.pointerSetters.tiltRotateY(0);
    this.pointerSetters.tiltRotateX(0);
    this.pointerSetters.shadowX(11);
    this.pointerSetters.shadowY(21);
    this.pointerSetters.sealX(0);
    this.pointerSetters.sealY(0);
    this.pointerSetters.flapLightSheen.style.setProperty('--sheen-x', '36%');
    this.pointerSetters.flapLightSheen.style.setProperty('--sheen-y', '28%');
  }

  /**
   * Live physical response while the user drags upward on the wax seal/envelope
   * before committing to full open. Returns the live flap angle in degrees.
   */
  updateDragProgress(targets: EnvelopeAnimationTargets, rawProgress: number): number {
    if (this.destroyed || this.started) {
      return 0;
    }

    const p = Math.max(0, Math.min(1, rawProgress));
    const angle = p * 42;

    gsap.set(targets.flapRotator, { rotationX: angle, force3D: true });
    gsap.set(targets.waxSeal, { scale: 1 + p * 0.045, y: -p * 2, force3D: true });
    gsap.set(targets.waxSealGlint, { opacity: 0.36 + p * 0.52 });
    gsap.set(targets.envelopeTilt, {
      rotationX: p * 2.6,
      rotationY: 0,
      y: -p * 2.5,
      force3D: true,
    });

    this.syncFlapLighting(targets, angle);
    return angle;
  }

  /** Smoothly springs the flap shut if the user releases a drag below threshold. */
  cancelDrag(targets: EnvelopeAnimationTargets): void {
    if (this.destroyed || this.started) {
      return;
    }

    const proxy = {
      angle: Number(gsap.getProperty(targets.flapRotator, 'rotationX')) || 0,
    };

    gsap.to(proxy, {
      angle: 0,
      duration: 0.42,
      ease: 'power3.out',
      onUpdate: () => {
        gsap.set(targets.flapRotator, { rotationX: proxy.angle, force3D: true });
        this.syncFlapLighting(targets, proxy.angle);
      },
    });

    gsap.to(targets.waxSeal, {
      scale: 1,
      y: 0,
      duration: 0.38,
      ease: 'power3.out',
    });

    gsap.to(targets.envelopeTilt, {
      rotationX: 0,
      y: 0,
      duration: 0.38,
      ease: 'power3.out',
    });
  }

  play(
    targets: EnvelopeAnimationTargets,
    callbacks: EnvelopeAnimationCallbacks,
    reducedMotion: boolean,
    options?: PlayOptions,
  ): boolean {
    if (this.started || this.destroyed) {
      return false;
    }

    this.started = true;
    this.killIdle();
    callbacks.onStateChange('opening');

    if (reducedMotion) {
      this.playReducedMotionSequence(targets, callbacks);
      return true;
    }

    this.playFullTimeline(targets, callbacks, options?.startFlapAngle ?? 0);
    return true;
  }

  reset(targets: EnvelopeAnimationTargets, reducedMotion: boolean): void {
    if (this.destroyed) {
      return;
    }

    this.clearTimers();
    this.killPlayTimeline();
    this.killIdle();
    this.started = false;

    const allElements = [
      targets.introBackdrop,
      targets.brandMark,
      targets.envelopeStage,
      targets.envelopeTilt,
      targets.envelopeGroundShadow,
      targets.flapOpenGroundShadow,
      targets.envBack,
      targets.envPocket,
      targets.envFlapWrapper,
      targets.flapRotator,
      targets.flapCastShadow,
      targets.flapOuterShade,
      targets.flapInnerShade,
      targets.flapLightSheen,
      targets.pocketInnerShadow,
      targets.waxSeal,
      targets.waxSealShadow,
      targets.waxSealGlint,
      targets.interactionHint,
      targets.cardSlot,
      targets.cardSheet,
      targets.cardSheen,
      targets.petalOne,
      targets.petalTwo,
      targets.petalThree,
      targets.coverStage,
    ];

    gsap.killTweensOf(allElements);
    gsap.set(allElements, { clearProps: 'all' });

    this.startIdle(targets, reducedMotion);
  }

  destroy(): void {
    this.destroyed = true;
    this.clearTimers();
    this.killPlayTimeline();
    this.killIdle();
  }

  /**
   * Computes physically coherent shading, cast shadows, and liner illumination
   * directly from the live 3D flap angle (0deg closed -> 180deg fully unfolded).
   */
  private syncFlapLighting(targets: EnvelopeAnimationTargets, angleDeg: number): void {
    const a = Math.max(0, Math.min(180, angleDeg));

    if (a <= 90) {
      const t = a / 90; // 0 -> 1 as outer face rises perpendicular to light
      // Outer cotton face darkens smoothly as it turns away from overhead/top-left sunlight
      gsap.set(targets.flapOuterShade, { opacity: t * 0.48 });

      // Cast shadow on front pocket stretches downward and dissolves as flap lifts off
      gsap.set(targets.flapCastShadow, {
        y: 7 + t * 24,
        scaleY: 1 - t * 0.38,
        opacity: Math.max(0, 0.76 * (1 - t * 1.18)),
      });

      // Wax seal cast shadow detaches quickly once adhesion breaks
      const sealLift = Math.min(1, a / 48);
      gsap.set(targets.waxSealShadow, {
        y: sealLift * 14,
        scale: 1 + sealLift * 0.28,
        opacity: Math.max(0, 0.92 * (1 - sealLift)),
      });

      // Fade wax seal cleanly out as the outer flap reaches 80deg-90deg edge-on so it never peeks behind the open tip
      const sealVis = a < 78 ? 1 : Math.max(0, 1 - (a - 78) / 12);
      gsap.set(targets.waxSeal, { opacity: sealVis });

      gsap.set(targets.flapInnerShade, { opacity: 0.44 });
      gsap.set(targets.flapOpenGroundShadow, { opacity: 0, scale: 0.92 });
    } else {
      const t = (a - 90) / 90; // 0 -> 1 as inner Lake Como liner unfolds flat onto linen
      gsap.set(targets.flapOuterShade, { opacity: 0.48 });
      gsap.set(targets.flapCastShadow, { opacity: 0 });
      gsap.set(targets.waxSealShadow, { opacity: 0 });
      gsap.set(targets.waxSeal, { opacity: 0 });

      // Inner watercolor liner catches morning light smoothly as it flattens out
      gsap.set(targets.flapInnerShade, { opacity: Math.max(0, 0.44 * (1 - t)) });

      // Soft ground shadow blooms on the linen tabletop directly beneath the open flap
      gsap.set(targets.flapOpenGroundShadow, {
        opacity: t * 0.85,
        scale: 0.92 + t * 0.08,
      });
    }
  }

  private playReducedMotionSequence(
    targets: EnvelopeAnimationTargets,
    callbacks: EnvelopeAnimationCallbacks,
  ): void {
    const tl = gsap.timeline();
    this.playTimeline = tl;

    let revealingFired = false;
    let completedFired = false;

    const fireRevealing = () => {
      if (!this.destroyed && !revealingFired) {
        revealingFired = true;
        callbacks.onStateChange('revealing');
      }
    };

    const fireCompleted = () => {
      if (!this.destroyed && !completedFired) {
        completedFired = true;
        callbacks.onStateChange('completed');
        callbacks.onCompleted();
      }
    };

    tl.to(targets.interactionHint, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0)
      .to(targets.brandMark, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0)
      .to(targets.introBackdrop, { opacity: 0, duration: 0.36, ease: 'power1.out' }, 0.04)
      .fromTo(
        targets.coverStage,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'power1.out' },
        0.08,
      )
      .call(fireRevealing, [], 0.14)
      .call(fireCompleted, [], TIMELINE_MS.reducedMotionDuration / 1000);

    const fallbackIfUnticked = (fn: () => void) => () => {
      if (tl.time() === 0) {
        fn();
      }
    };
    this.schedule(fallbackIfUnticked(fireRevealing), 140);
    this.schedule(fallbackIfUnticked(fireCompleted), TIMELINE_MS.reducedMotionDuration);
  }

  private playFullTimeline(
    targets: EnvelopeAnimationTargets,
    callbacks: EnvelopeAnimationCallbacks,
    startFlapAngle: number,
  ): void {
    gsap.killTweensOf([
      targets.envelopeTilt,
      targets.envelopeGroundShadow,
      targets.waxSeal,
      targets.waxSealGlint,
      targets.interactionHint,
      targets.petalOne,
      targets.petalTwo,
      targets.petalThree,
    ]);

    const tl = gsap.timeline();
    this.playTimeline = tl;

    let flapMidpointFired = false;
    let revealingFired = false;
    let cardClearFired = false;
    let completedFired = false;

    const fireFlapMidpoint = () => {
      if (!this.destroyed && !flapMidpointFired) {
        flapMidpointFired = true;
        callbacks.onFlapMidpoint();
      }
    };

    const fireRevealing = () => {
      if (!this.destroyed && !revealingFired) {
        revealingFired = true;
        callbacks.onStateChange('revealing');
      }
    };

    const fireCardClearPocket = () => {
      if (!this.destroyed && !cardClearFired) {
        cardClearFired = true;
        callbacks.onCardClearPocket();
      }
    };

    const fireCompleted = () => {
      if (!this.destroyed && !completedFired) {
        completedFired = true;
        callbacks.onStateChange('completed');
        callbacks.onCompleted();
      }
    };

    const fromDrag = startFlapAngle > 2;
    const flapProxy = { angle: Math.max(0, Math.min(85, startFlapAngle)) };

    // =========================================================================
    // BEAT 1 (0.00s -> 0.42s): Tactile Seal Press & Crisp Wax Adhesion Release
    // =========================================================================
    tl.to(
      targets.interactionHint,
      { opacity: 0, y: 12, duration: 0.24, ease: 'power2.out' },
      0,
    )
      .to(
        targets.brandMark,
        { opacity: 0, y: -10, duration: 0.28, ease: 'power2.out' },
        0,
      )
      .call(() => callbacks.onSealRelease?.(), [], fromDrag ? 0.02 : 0.14);

    if (!fromDrag) {
      // Envelope gently compresses into the linen tabletop under finger pressure
      tl.to(
        targets.envelopeTilt,
        {
          rotationX: 0,
          rotationY: 0,
          scale: 0.984,
          y: 3,
          duration: 0.13,
          ease: 'power2.out',
        },
        0,
      )
        .to(
          targets.envelopeGroundShadow,
          {
            x: 9,
            y: 16,
            scale: 0.968,
            opacity: 0.96,
            duration: 0.13,
            ease: 'power2.out',
          },
          0,
        )
        .to(
          targets.envelopeTilt,
          {
            scale: 1,
            y: 0,
            duration: 0.2,
            ease: 'power2.out',
          },
          0.13,
        )
        .to(
          targets.envelopeGroundShadow,
          {
            x: 11,
            y: 21,
            scale: 0.985,
            opacity: 0.86,
            duration: 0.2,
            ease: 'power2.out',
          },
          0.13,
        )
        // Wax seal depresses gently, flashes specular morning glint, then breaks free
        .to(
          targets.waxSeal,
          {
            x: 0,
            y: 1.5,
            scale: 0.935,
            duration: 0.13,
            ease: 'power2.in',
          },
          0,
        )
        .to(
          targets.waxSealGlint,
          {
            opacity: 0.92,
            scale: 1.14,
            duration: 0.14,
            ease: 'power2.out',
          },
          0.04,
        )
        .to(
          targets.waxSeal,
          {
            y: -1,
            scale: 1.03,
            duration: 0.16,
            ease: 'power2.out',
          },
          0.13,
        )
        .to(
          targets.waxSeal,
          {
            y: 0,
            scale: 1,
            duration: 0.14,
            ease: 'power2.inOut',
          },
          0.29,
        );
    } else {
      tl.to(
        targets.envelopeTilt,
        {
          rotationX: 0,
          rotationY: 0,
          scale: 1,
          y: 0,
          duration: 0.24,
          ease: 'power2.out',
        },
        0,
      ).to(
        targets.waxSeal,
        {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.22,
          ease: 'power2.out',
        },
        0,
      );
    }

    // =========================================================================
    // BEAT 2 (0.30s -> 1.28s): True 3D Flap Unfold + Angle-Synced Studio Light
    // =========================================================================
    tl.call(() => callbacks.onFlapUnfold?.(), [], TIMELINE_MS.flapStart / 1000)
      .to(
        flapProxy,
        {
          angle: 180,
          duration: (TIMELINE_MS.flapEnd - TIMELINE_MS.flapStart) / 1000,
          ease: 'power2.inOut',
          onUpdate: () => {
            gsap.set(targets.flapRotator, { rotationX: flapProxy.angle, force3D: true });
            this.syncFlapLighting(targets, flapProxy.angle);
            if (flapProxy.angle >= 90) {
              fireFlapMidpoint();
            }
          },
        },
        TIMELINE_MS.flapStart / 1000,
      )
      // Frame-accurate midpoint safeguard in case browser frames jump across 90deg
      .call(fireFlapMidpoint, [], TIMELINE_MS.flapMidpoint / 1000)
      // Interior pocket cavity ambient occlusion deepens smoothly once opened
      .to(
        targets.pocketInnerShadow,
        {
          opacity: 0.72,
          duration: 0.54,
          ease: 'power2.out',
        },
        0.68,
      )
      // Glide envelope smoothly downward so the open Lake Como watercolor liner takes center stage
      .to(
        targets.envelopeStage,
        {
          yPercent: 24,
          duration: 0.92,
          ease: 'power2.inOut',
        },
        0.36,
      );

    // =========================================================================
    // BEAT 2.5 (1.28s -> 1.58s): Editorial Breath to Admire the Watercolor Liner
    // =========================================================================

    // =========================================================================
    // BEAT 3 (1.58s -> 2.84s): Two-Hand Card Slide + Depth-of-Field Focus Shift
    // =========================================================================
    const envelopeSleeveLayers = [
      targets.envBack,
      targets.envPocket,
      targets.envFlapWrapper,
      targets.envelopeGroundShadow,
      targets.flapOpenGroundShadow,
    ];

    tl.call(fireRevealing, [], TIMELINE_MS.cardRevealStart / 1000)
      .call(() => callbacks.onCardSlide?.(), [], TIMELINE_MS.cardRevealStart / 1000)
      // Phase 3A: Envelope glides further down WHILE card slides smoothly out of the pocket sleeve
      .to(
        targets.envelopeStage,
        {
          yPercent: 41,
          duration: 0.56,
          ease: 'power2.inOut',
        },
        TIMELINE_MS.cardRevealStart / 1000,
      )
      .to(
        targets.cardSlot,
        {
          yPercent: -98,
          rotationZ: -0.65,
          scale: 1.025,
          duration: 0.56,
          ease: 'power2.inOut',
        },
        TIMELINE_MS.cardRevealStart / 1000,
      )
      // Ambient petals stir gently in the paper air current
      .to(
        targets.petalOne,
        {
          x: -22,
          y: -32,
          rotation: -44,
          opacity: 0.8,
          duration: 1.15,
          ease: 'sine.inOut',
        },
        1.5,
      )
      .to(
        targets.petalTwo,
        {
          x: 24,
          y: -28,
          rotation: 52,
          opacity: 0.76,
          duration: 1.2,
          ease: 'sine.inOut',
        },
        1.54,
      )
      .to(
        targets.petalThree,
        {
          x: -28,
          y: 26,
          rotation: 142,
          opacity: 0.52,
          duration: 1.15,
          ease: 'sine.inOut',
        },
        1.56,
      )
      // Frame-accurate z-swap at exact apex where card bottom clears pocket mouth (zero pop!)
      .call(fireCardClearPocket, [], TIMELINE_MS.cardClearPocket / 1000)
      // Phase 3B: Solid cotton envelope softly recedes into lens depth-of-field while card glides dead-center
      .to(
        envelopeSleeveLayers,
        {
          y: 44,
          filter: 'blur(2.8px) brightness(0.97)',
          duration: 0.68,
          ease: 'power2.out',
        },
        2.16,
      )
      .to(
        targets.cardSlot,
        {
          yPercent: -44,
          rotationZ: 0,
          scale: 1.18,
          duration: 0.68,
          ease: 'power3.out',
        },
        2.16,
      )
      .to(
        targets.cardSheet,
        {
          boxShadow:
            '0 2px 0 rgba(246,234,222,0.98), 0 4px 0 rgba(214,188,166,0.94), 8px 34px 66px -14px rgba(52,22,16,0.44), inset 0 0 0 1px rgba(255,252,247,0.78), inset 0 0 26px rgba(154,114,86,0.1)',
          duration: 0.64,
          ease: 'power2.out',
        },
        2.16,
      )
      // Warm morning-gold specular sheen glides diagonally across the gold foil filigree & cotton card
      .fromTo(
        targets.cardSheen,
        { xPercent: -120 },
        {
          xPercent: 148,
          duration: 0.82,
          ease: 'power2.inOut',
        },
        2.12,
      );

    // =========================================================================
    // BEAT 4 (2.86s -> 3.74s): Seamless Card-to-Cover Bloom
    // =========================================================================
    tl.to(
      targets.envBack,
      {
        y: 80,
        opacity: 0,
        duration: 0.36,
        ease: 'power2.in',
      },
      TIMELINE_MS.transitionStart / 1000,
    )
      .to(
        [targets.envPocket, targets.envFlapWrapper, targets.envelopeGroundShadow, targets.flapOpenGroundShadow],
        {
          y: 80,
          opacity: 0,
          duration: 0.56,
          ease: 'power2.inOut',
        },
        TIMELINE_MS.transitionStart / 1000,
      )
      .to(
        targets.cardSlot,
        {
          scale: 1.42,
          yPercent: -48,
          opacity: 0,
          duration: 0.64,
          ease: 'power2.inOut',
        },
        TIMELINE_MS.transitionStart / 1000,
      )
      .to(
        [targets.petalOne, targets.petalTwo, targets.petalThree],
        {
          opacity: 0,
          duration: 0.52,
          ease: 'power2.out',
        },
        TIMELINE_MS.transitionStart / 1000,
      )
      .fromTo(
        targets.coverStage,
        { opacity: 0, scale: 0.96 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.86,
          ease: 'power3.out',
        },
        TIMELINE_MS.transitionStart / 1000,
      )
      .to(
        targets.introBackdrop,
        {
          opacity: 0,
          duration: 0.72,
          ease: 'power2.out',
        },
        2.98,
      )
      .call(fireCompleted, [], TIMELINE_MS.totalDuration / 1000);

    // Safe fallback only for headless/fake-timer unit test environments where rAF does not tick
    const fallbackIfUnticked = (fn: () => void) => () => {
      if (tl.time() === 0) {
        fn();
      }
    };
    this.schedule(fallbackIfUnticked(fireFlapMidpoint), TIMELINE_MS.flapMidpoint);
    this.schedule(fallbackIfUnticked(fireRevealing), TIMELINE_MS.cardRevealStart);
    this.schedule(fallbackIfUnticked(fireCardClearPocket), TIMELINE_MS.cardClearPocket);
    this.schedule(fallbackIfUnticked(fireCompleted), TIMELINE_MS.totalDuration);
  }

  private schedule(fn: () => void, delayMs: number): void {
    if (this.destroyed) {
      return;
    }

    const timer = setTimeout(() => {
      if (!this.destroyed) {
        fn();
      }
    }, delayMs);

    this.activeTimers.push(timer);
  }

  private clearTimers(): void {
    for (const timer of this.activeTimers) {
      clearTimeout(timer);
    }
    this.activeTimers = [];
  }

  private killPlayTimeline(): void {
    if (this.playTimeline) {
      this.playTimeline.kill();
      this.playTimeline = null;
    }
  }

  private killIdle(): void {
    if (this.idleContext) {
      this.idleContext.revert();
      this.idleContext = null;
    }
    this.pointerSetters = null;
  }
}
