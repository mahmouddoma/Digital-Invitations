import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';

@Directive({
  selector: '[appScrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  /** Intersection threshold (0..1) before triggering reveal. */
  readonly revealThreshold = input<number>(0.12);
  readonly revealed = output<void>();

  private observer: IntersectionObserver | null = null;
  private initialized = false;
  private hasRevealed = false;

  constructor() {
    afterNextRender(() => {
      this.setupReveal();
    });

    this.destroyRef.onDestroy(() => {
      this.cleanup();
    });
  }

  private setupReveal(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;

    const el = this.elementRef.nativeElement;
    const win = this.document.defaultView;

    const prefersReducedMotion =
      !!win &&
      typeof win.matchMedia === 'function' &&
      win.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (
      prefersReducedMotion ||
      !win ||
      typeof win.IntersectionObserver !== 'function'
    ) {
      this.markVisible(el);
      return;
    }

    // If element is already intersecting or above the bottom fold, reveal right away
    const rect = el.getBoundingClientRect();
    if (rect.top < win.innerHeight * 0.94) {
      this.markVisible(el);
      return;
    }

    el.classList.add('reveal-armed');

    try {
      this.observer = new win.IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top < win.innerHeight) {
              this.markVisible(el);
              this.cleanup();
              break;
            }
          }
        },
        {
          threshold: this.revealThreshold(),
          rootMargin: '0px 0px -4% 0px',
        },
      );
      this.observer.observe(el);
    } catch {
      // Fail-safe: never leave content hidden if observer throws
      this.markVisible(el);
    }
  }

  private markVisible(el: HTMLElement): void {
    if (this.hasRevealed) {
      return;
    }
    this.hasRevealed = true;
    el.classList.remove('reveal-armed');
    el.classList.add('is-revealed');
    this.revealed.emit();
  }

  private cleanup(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
