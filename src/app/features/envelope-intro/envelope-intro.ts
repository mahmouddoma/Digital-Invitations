import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MusicConfig } from '../../core/config/wedding-invitation.config';
import { WeddingMusicService } from '../../core/services/wedding-music.service';
import {
  EnvelopeAnimationController,
  EnvelopeAnimationTargets,
} from './envelope-animation.controller';
import { EnvelopeFoleyService } from './envelope-foley.service';
import {
  DEFAULT_INVITATION_CONFIG,
  EnvelopeIntroState,
  INTRO_ASSETS_V3,
  InvitationCoverConfig,
} from './envelope-intro.config';
import { InvitationCover } from './invitation-cover/invitation-cover';

const DRAG_ENGAGE_PX = 8;
const DRAG_COMMIT_PX = 34;
const DRAG_FULL_RANGE_PX = 108;

@Component({
  selector: 'app-envelope-intro',
  imports: [InvitationCover],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './envelope-intro.html',
  styleUrl: './envelope-intro.css',
})
export class EnvelopeIntro {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly foley = inject(EnvelopeFoleyService);
  private readonly weddingMusic = inject(WeddingMusicService);
  private readonly animationController = new EnvelopeAnimationController();

  readonly config = input<InvitationCoverConfig>(DEFAULT_INVITATION_CONFIG);
  readonly musicConfig = input<MusicConfig | null>(null);
  readonly completed = output<void>();
  readonly replayed = output<void>();

  protected readonly assets = INTRO_ASSETS_V3;

  readonly state = signal<EnvelopeIntroState>('idle');
  readonly assetsReady = signal<boolean>(false);
  readonly isFlapBehindCard = signal<boolean>(false);
  readonly isCardAbovePocket = signal<boolean>(false);
  readonly reducedMotion = signal<boolean>(false);
  readonly isDraggingSeal = signal<boolean>(false);

  protected readonly foleyMuted = this.foley.muted;
  protected readonly canTrigger = computed(
    () => this.state() === 'idle' && this.assetsReady(),
  );
  protected readonly isCoverRevealed = computed(
    () => this.state() === 'revealing' || this.state() === 'completed',
  );
  protected readonly isIntroCompleted = computed(() => this.state() === 'completed');
  protected readonly openAriaLabel = computed(() => {
    const c = this.config();
    return `Open wedding invitation for ${c.partnerOne} and ${c.partnerTwo}`;
  });

  private readonly introBackdropRef = viewChild<ElementRef<HTMLElement>>('introBackdrop');
  private readonly brandMarkRef = viewChild<ElementRef<HTMLElement>>('brandMark');
  private readonly envelopeStageRef = viewChild<ElementRef<HTMLElement>>('envelopeStage');
  private readonly envelopeTiltRef = viewChild<ElementRef<HTMLElement>>('envelopeTilt');
  private readonly envelopeGroundShadowRef =
    viewChild<ElementRef<HTMLElement>>('envelopeGroundShadow');
  private readonly flapOpenGroundShadowRef =
    viewChild<ElementRef<HTMLElement>>('flapOpenGroundShadow');
  private readonly envBackRef = viewChild<ElementRef<HTMLElement>>('envBack');
  private readonly envPocketRef = viewChild<ElementRef<HTMLElement>>('envPocket');
  private readonly envFlapWrapperRef = viewChild<ElementRef<HTMLElement>>('envFlapWrapper');
  private readonly flapRotatorRef = viewChild<ElementRef<HTMLElement>>('flapRotator');
  private readonly flapCastShadowRef =
    viewChild<ElementRef<HTMLElement>>('flapCastShadow');
  private readonly flapOuterShadeRef =
    viewChild<ElementRef<HTMLElement>>('flapOuterShade');
  private readonly flapInnerShadeRef =
    viewChild<ElementRef<HTMLElement>>('flapInnerShade');
  private readonly flapLightSheenRef =
    viewChild<ElementRef<HTMLElement>>('flapLightSheen');
  private readonly pocketInnerShadowRef =
    viewChild<ElementRef<HTMLElement>>('pocketInnerShadow');
  private readonly waxSealRef = viewChild<ElementRef<HTMLElement>>('waxSeal');
  private readonly waxSealShadowRef =
    viewChild<ElementRef<HTMLElement>>('waxSealShadow');
  private readonly waxSealGlintRef = viewChild<ElementRef<HTMLElement>>('waxSealGlint');
  private readonly interactionHintRef =
    viewChild<ElementRef<HTMLElement>>('interactionHint');
  private readonly cardSlotRef = viewChild<ElementRef<HTMLElement>>('cardSlot');
  private readonly cardSheetRef = viewChild<ElementRef<HTMLElement>>('cardSheet');
  private readonly cardSheenRef = viewChild<ElementRef<HTMLElement>>('cardSheen');
  private readonly petalOneRef = viewChild<ElementRef<HTMLElement>>('petalOne');
  private readonly petalTwoRef = viewChild<ElementRef<HTMLElement>>('petalTwo');
  private readonly petalThreeRef = viewChild<ElementRef<HTMLElement>>('petalThree');
  private readonly coverStageRef = viewChild<ElementRef<HTMLElement>>('coverStage');
  private readonly invitationCoverRef = viewChild(InvitationCover);

  private mediaQueryList: MediaQueryList | null = null;
  private mediaQueryListener: ((event: MediaQueryListEvent) => void) | null = null;
  private orientationListener: ((event: DeviceOrientationEvent) => void) | null = null;
  private scrollBlocker: ((event: Event) => void) | null = null;
  private preloadFallbackTimer: ReturnType<typeof setTimeout> | null = null;
  private isDestroyed = false;

  // Interactive drag-to-unseal gesture state
  private dragPointerId: number | null = null;
  private dragStartY = 0;
  private dragMaxPullPx = 0;
  private dragFlapAngle = 0;
  private suppressNextClick = false;

  constructor() {
    afterNextRender(() => {
      this.initializeReducedMotionPreference();
      this.initializeGyroscopeTilt();
      this.lockScroll();
      this.preloadEssentialAssets();
    });

    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
      this.animationController.destroy();
      this.unlockScroll();
      this.teardownReducedMotionListener();
      this.teardownGyroscopeListener();
      if (this.preloadFallbackTimer !== null) {
        clearTimeout(this.preloadFallbackTimer);
        this.preloadFallbackTimer = null;
      }
    });
  }

  onToggleFoleyMute(event: Event): void {
    event.stopPropagation();
    this.foley.toggleMute();
    const isMuted = this.foley.muted();
    this.weddingMusic.muteFromIntro(isMuted);
    if (!isMuted) {
      this.foley.unlock();
    }
  }

  onStagePointerMove(event: PointerEvent): void {
    if (
      event.pointerType !== 'mouse' ||
      !this.canTrigger() ||
      this.reducedMotion() ||
      this.isDraggingSeal()
    ) {
      return;
    }

    const win = this.document.defaultView;
    if (!win || win.innerWidth === 0 || win.innerHeight === 0) {
      return;
    }

    const nx = (event.clientX / win.innerWidth) * 2 - 1;
    const ny = (event.clientY / win.innerHeight) * 2 - 1;
    this.animationController.updatePointerTilt(nx, ny);
  }

  onStagePointerLeave(): void {
    if (!this.canTrigger() || this.reducedMotion() || this.isDraggingSeal()) {
      return;
    }
    this.animationController.resetPointerTilt();
  }

  onTriggerPointerDown(event: PointerEvent): void {
    if (!this.canTrigger() || this.reducedMotion() || event.button > 0) {
      return;
    }

    this.foley.unlock();
    this.dragPointerId = event.pointerId;
    this.dragStartY = event.clientY;
    this.dragMaxPullPx = 0;
    this.dragFlapAngle = 0;

    const target = event.currentTarget as HTMLElement | null;
    if (target && typeof target.setPointerCapture === 'function') {
      try {
        target.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic or unsupported capture
      }
    }
  }

  onTriggerPointerMove(event: PointerEvent): void {
    if (this.dragPointerId !== event.pointerId || !this.canTrigger()) {
      return;
    }

    const pullUpPx = Math.max(0, this.dragStartY - event.clientY);
    this.dragMaxPullPx = Math.max(this.dragMaxPullPx, pullUpPx);

    if (pullUpPx >= DRAG_ENGAGE_PX) {
      this.isDraggingSeal.set(true);
      const targets = this.collectAnimationTargets();
      if (targets) {
        const progress = Math.min(1, (pullUpPx - DRAG_ENGAGE_PX) / DRAG_FULL_RANGE_PX);
        this.dragFlapAngle = this.animationController.updateDragProgress(targets, progress);
      }
    }
  }

  onTriggerPointerUp(event: PointerEvent): void {
    if (this.dragPointerId !== event.pointerId) {
      return;
    }

    const pullUpPx = Math.max(0, this.dragStartY - event.clientY);
    const engagedDrag = this.isDraggingSeal();
    const angle = this.dragFlapAngle;

    this.clearDragState();

    if (!engagedDrag) {
      // Standard tap/click: let click handler trigger cleanly
      return;
    }

    this.suppressNextClick = true;

    if (pullUpPx >= DRAG_COMMIT_PX || this.dragMaxPullPx >= DRAG_COMMIT_PX + 12) {
      this.onOpenEnvelope(angle);
    } else {
      const targets = this.collectAnimationTargets();
      if (targets) {
        this.animationController.cancelDrag(targets);
      }
    }
  }

  onTriggerPointerCancel(): void {
    if (this.dragPointerId === null) {
      return;
    }
    const wasDragging = this.isDraggingSeal();
    this.clearDragState();
    if (wasDragging) {
      const targets = this.collectAnimationTargets();
      if (targets) {
        this.animationController.cancelDrag(targets);
      }
    }
  }

  onTriggerClick(): void {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    this.onOpenEnvelope();
  }

  onOpenEnvelope(startFlapAngle = 0): void {
    if (!this.canTrigger() || this.animationController.hasStarted) {
      return;
    }

    this.foley.unlock();
    this.weddingMusic.startOnSealOpen(this.musicConfig(), this.foley.muted());

    const targets = this.collectAnimationTargets();
    if (!targets) {
      return;
    }

    const isReduced = this.reducedMotion();

    this.animationController.play(
      targets,
      {
        onStateChange: (nextState) => {
          this.state.set(nextState);
        },
        onFlapMidpoint: () => {
          this.isFlapBehindCard.set(true);
        },
        onCardClearPocket: () => {
          this.isCardAbovePocket.set(true);
        },
        onSealRelease: () => {
          this.foley.playSealRelease(isReduced);
        },
        onFlapUnfold: () => {
          this.foley.playFlapUnfold(isReduced);
        },
        onCardSlide: () => {
          this.foley.playCardSlide(isReduced);
        },
        onCompleted: () => {
          this.unlockScroll();
          this.completed.emit();
          queueMicrotask(() => {
            if (!this.isDestroyed) {
              this.invitationCoverRef()?.focusHeading();
            }
          });
        },
      },
      isReduced,
      { startFlapAngle },
    );
  }

  onReplayEnvelope(): void {
    const targets = this.collectAnimationTargets();
    if (!targets) {
      return;
    }

    const win = this.document.defaultView;
    if (win && typeof win.scrollTo === 'function') {
      win.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }

    this.clearDragState();
    this.suppressNextClick = false;
    this.isFlapBehindCard.set(false);
    this.isCardAbovePocket.set(false);
    this.state.set('idle');
    this.lockScroll();
    this.animationController.reset(targets, this.reducedMotion());
    this.replayed.emit();
  }

  private clearDragState(): void {
    this.dragPointerId = null;
    this.dragStartY = 0;
    this.dragMaxPullPx = 0;
    this.dragFlapAngle = 0;
    this.isDraggingSeal.set(false);
  }

  private startIdleExperience(): void {
    if (this.isDestroyed || this.animationController.hasStarted) {
      return;
    }
    const targets = this.collectAnimationTargets();
    if (targets) {
      this.animationController.startIdle(targets, this.reducedMotion());
    }
  }

  private collectAnimationTargets(): EnvelopeAnimationTargets | null {
    const introBackdrop = this.introBackdropRef()?.nativeElement;
    const brandMark = this.brandMarkRef()?.nativeElement;
    const envelopeStage = this.envelopeStageRef()?.nativeElement;
    const envelopeTilt = this.envelopeTiltRef()?.nativeElement;
    const envelopeGroundShadow = this.envelopeGroundShadowRef()?.nativeElement;
    const flapOpenGroundShadow = this.flapOpenGroundShadowRef()?.nativeElement;
    const envBack = this.envBackRef()?.nativeElement;
    const envPocket = this.envPocketRef()?.nativeElement;
    const envFlapWrapper = this.envFlapWrapperRef()?.nativeElement;
    const flapRotator = this.flapRotatorRef()?.nativeElement;
    const flapCastShadow = this.flapCastShadowRef()?.nativeElement;
    const flapOuterShade = this.flapOuterShadeRef()?.nativeElement;
    const flapInnerShade = this.flapInnerShadeRef()?.nativeElement;
    const flapLightSheen = this.flapLightSheenRef()?.nativeElement;
    const pocketInnerShadow = this.pocketInnerShadowRef()?.nativeElement;
    const waxSeal = this.waxSealRef()?.nativeElement;
    const waxSealShadow = this.waxSealShadowRef()?.nativeElement;
    const waxSealGlint = this.waxSealGlintRef()?.nativeElement;
    const interactionHint = this.interactionHintRef()?.nativeElement;
    const cardSlot = this.cardSlotRef()?.nativeElement;
    const cardSheet = this.cardSheetRef()?.nativeElement;
    const cardSheen = this.cardSheenRef()?.nativeElement;
    const petalOne = this.petalOneRef()?.nativeElement;
    const petalTwo = this.petalTwoRef()?.nativeElement;
    const petalThree = this.petalThreeRef()?.nativeElement;
    const coverStage = this.coverStageRef()?.nativeElement;

    if (
      !introBackdrop ||
      !brandMark ||
      !envelopeStage ||
      !envelopeTilt ||
      !envelopeGroundShadow ||
      !flapOpenGroundShadow ||
      !envBack ||
      !envPocket ||
      !envFlapWrapper ||
      !flapRotator ||
      !flapCastShadow ||
      !flapOuterShade ||
      !flapInnerShade ||
      !flapLightSheen ||
      !pocketInnerShadow ||
      !waxSeal ||
      !waxSealShadow ||
      !waxSealGlint ||
      !interactionHint ||
      !cardSlot ||
      !cardSheet ||
      !cardSheen ||
      !petalOne ||
      !petalTwo ||
      !petalThree ||
      !coverStage
    ) {
      return null;
    }

    return {
      introBackdrop,
      brandMark,
      envelopeStage,
      envelopeTilt,
      envelopeGroundShadow,
      flapOpenGroundShadow,
      envBack,
      envPocket,
      envFlapWrapper,
      flapRotator,
      flapCastShadow,
      flapOuterShade,
      flapInnerShade,
      flapLightSheen,
      pocketInnerShadow,
      waxSeal,
      waxSealShadow,
      waxSealGlint,
      interactionHint,
      cardSlot,
      cardSheet,
      cardSheen,
      petalOne,
      petalTwo,
      petalThree,
      coverStage,
    };
  }

  private initializeReducedMotionPreference(): void {
    const win = this.document.defaultView;
    if (!win || typeof win.matchMedia !== 'function') {
      return;
    }

    this.mediaQueryList = win.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion.set(this.mediaQueryList.matches);

    this.mediaQueryListener = (event: MediaQueryListEvent) => {
      this.reducedMotion.set(event.matches);
    };
    this.mediaQueryList.addEventListener('change', this.mediaQueryListener);
  }

  private teardownReducedMotionListener(): void {
    if (this.mediaQueryList && this.mediaQueryListener) {
      this.mediaQueryList.removeEventListener('change', this.mediaQueryListener);
      this.mediaQueryListener = null;
      this.mediaQueryList = null;
    }
  }

  private initializeGyroscopeTilt(): void {
    const win = this.document.defaultView;
    if (!win || !('DeviceOrientationEvent' in win)) {
      return;
    }

    this.orientationListener = (event: DeviceOrientationEvent) => {
      if (
        !this.canTrigger() ||
        this.reducedMotion() ||
        this.isDraggingSeal() ||
        event.gamma === null ||
        event.beta === null
      ) {
        return;
      }

      // Normalize gentle handheld phone tilt (-24deg..+24deg around natural 45deg holding angle)
      const nx = Math.max(-1, Math.min(1, event.gamma / 24));
      const ny = Math.max(-1, Math.min(1, (event.beta - 45) / 24));
      this.animationController.updatePointerTilt(nx, ny);
    };

    win.addEventListener('deviceorientation', this.orientationListener, { passive: true });
  }

  private teardownGyroscopeListener(): void {
    const win = this.document.defaultView;
    if (win && this.orientationListener) {
      win.removeEventListener('deviceorientation', this.orientationListener);
      this.orientationListener = null;
    }
  }

  private preloadEssentialAssets(): void {
    const win = this.document.defaultView;
    if (!win) {
      this.assetsReady.set(true);
      this.startIdleExperience();
      return;
    }

    const criticalUrls = [
      this.assets.blushPaper,
      this.assets.villaLiner,
      this.assets.linenTabletop,
      this.assets.waxSeal,
      this.assets.ivoryPaper,
      this.assets.paperTexture,
    ];

    const secondaryUrls = [
      this.assets.heroBackground,
      this.assets.goldOrnament,
      this.assets.petalOne,
      this.assets.petalTwo,
    ];

    const markReady = () => {
      if (this.preloadFallbackTimer !== null) {
        clearTimeout(this.preloadFallbackTimer);
        this.preloadFallbackTimer = null;
      }
      if (!this.isDestroyed && !this.assetsReady()) {
        this.assetsReady.set(true);
        this.startIdleExperience();
      }
    };

    this.preloadFallbackTimer = setTimeout(markReady, 1800);

    Promise.all(criticalUrls.map((url) => this.preloadImage(url))).then(markReady);

    for (const url of secondaryUrls) {
      void this.preloadImage(url);
    }
  }

  private preloadImage(url: string): Promise<void> {
    return new Promise((resolve) => {
      const img = this.document.createElement('img');
      const finish = () => resolve();
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      };
      img.onerror = finish;
      img.src = url;
    });
  }

  private lockScroll(): void {
    this.document.documentElement.classList.add('intro-scroll-locked');
    this.document.body.classList.add('intro-scroll-locked');

    if (!this.scrollBlocker) {
      this.scrollBlocker = (event: Event) => {
        if (this.state() !== 'completed') {
          event.preventDefault();
        }
      };
      this.document.addEventListener('touchmove', this.scrollBlocker, { passive: false });
      this.document.addEventListener('wheel', this.scrollBlocker, { passive: false });
    }
  }

  private unlockScroll(): void {
    this.document.documentElement.classList.remove('intro-scroll-locked');
    this.document.body.classList.remove('intro-scroll-locked');

    if (this.scrollBlocker) {
      this.document.removeEventListener('touchmove', this.scrollBlocker);
      this.document.removeEventListener('wheel', this.scrollBlocker);
      this.scrollBlocker = null;
    }
  }
}
