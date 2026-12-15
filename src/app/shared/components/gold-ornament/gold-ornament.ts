import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextOrnamentId = 0;

@Component({
  selector: 'app-gold-ornament',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ornament-wrap"
      [class.is-compact]="compact()"
      [class.is-drawn]="drawn()"
      aria-hidden="true"
    >
      <svg
        class="ornament-svg"
        viewBox="0 0 600 92"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient [attr.id]="gradientId" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#C6A16D" stop-opacity="0.35" />
            <stop offset="22%" stop-color="#C6A16D" stop-opacity="0.95" />
            <stop offset="50%" stop-color="#B08952" stop-opacity="1" />
            <stop offset="78%" stop-color="#C6A16D" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#C6A16D" stop-opacity="0.35" />
          </linearGradient>
        </defs>
        <path
          class="ornament-stroke ornament-flourish"
          d="M300 45 C270 10 244 10 231 31 C219 51 245 62 251 44 C255 32 239 30 237 40 M300 45 C268 78 236 79 203 52 S145 22 110 45 S55 58 18 45 M203 52 C183 65 172 66 158 52 M110 45 C85 28 66 26 48 38"
          [attr.stroke]="strokeUrl"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          class="ornament-stroke ornament-flourish"
          transform="translate(600 0) scale(-1 1)"
          d="M300 45 C270 10 244 10 231 31 C219 51 245 62 251 44 C255 32 239 30 237 40 M300 45 C268 78 236 79 203 52 S145 22 110 45 S55 58 18 45 M203 52 C183 65 172 66 158 52 M110 45 C85 28 66 26 48 38"
          [attr.stroke]="strokeUrl"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          class="ornament-stroke ornament-diamond"
          d="M300 12 Q321 30 300 45 Q279 30 300 12Z M300 45 Q320 61 300 80 Q280 61 300 45Z"
          [attr.stroke]="strokeUrl"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .ornament-wrap {
      display: flex;
      justify-content: center;
      width: 100%;
    }

    .ornament-svg {
      width: clamp(168px, 52vw, 240px);
      height: auto;
      display: block;
    }

    .ornament-wrap.is-compact .ornament-svg {
      width: clamp(132px, 40vw, 186px);
    }

    .ornament-flourish {
      stroke-dasharray: 760;
      stroke-dashoffset: 760;
      transition: stroke-dashoffset 1250ms var(--ease-luxury) 140ms;
    }

    .ornament-diamond {
      stroke-dasharray: 220;
      stroke-dashoffset: 220;
      transition: stroke-dashoffset 780ms var(--ease-luxury) 40ms;
    }

    .ornament-wrap.is-drawn .ornament-flourish,
    .ornament-wrap.is-drawn .ornament-diamond {
      stroke-dashoffset: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .ornament-flourish,
      .ornament-diamond {
        stroke-dashoffset: 0;
        transition: none;
      }
    }
  `,
})
export class GoldOrnament {
  readonly compact = input<boolean>(false);
  readonly drawn = input<boolean>(true);
  protected readonly gradientId = `dawa-ornament-foil-${++nextOrnamentId}`;
  protected readonly strokeUrl = `url(#${this.gradientId})`;
}
