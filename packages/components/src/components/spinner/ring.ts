import { css, html, nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { SpinnerContext } from './spinner-shared.js';

const MAX_RADIUS = 44;
const AT_FULL = 100;
/** Stroke used when nothing is set; `--war-spinner-stroke-width` replaces it. */
const DEFAULT_STROKE = 8;

/** Radius that keeps the whole stroke inside the 100 x 100 box, even when it is very thick. */
export function ringRadius(strokeWidth: number): number {
  return Math.min(MAX_RADIUS, 50 - strokeWidth / 2);
}

export const ringStyles = css`
  .ring {
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
    aspect-ratio: 1;
    flex: none;
    overflow: visible;
    fill: none;
    stroke-width: 8;
    transform: rotate(-90deg);
  }
  .ring.turning {
    animation: war-spinner-spin var(--war-spinner-duration) linear infinite;
    animation-direction: var(--war-spinner-direction, normal);
    animation-delay: var(--war-spinner-delay, 0ms);
    animation-play-state: var(--war-spinner-play-state, running);
  }
  .ring .track {
    stroke: var(
      --war-spinner-track,
      var(
        --war-spinner-track-color,
        var(--war-spinner-variant-track, var(--war-color-border-subtle))
      )
    );
  }
  .ring .arc {
    stroke: var(--war-spinner-arc-stroke, currentColor);
    stroke-linecap: var(--war-spinner-cap, round);
    transition:
      stroke-dasharray var(--war-spinner-transition, var(--war-duration-slow))
        ease-out,
      opacity var(--war-spinner-transition, var(--war-duration-slow)) ease-out;
  }
  .ring .arc.empty {
    opacity: 0;
  }
  .ring .arc.breathe {
    animation: war-spinner-breathe calc(var(--war-spinner-duration) * 1.4)
      ease-in-out infinite;
    animation-play-state: var(--war-spinner-play-state, running);
  }
  .ring .segment {
    stroke: var(
      --war-spinner-track,
      var(--war-spinner-track-color, var(--war-color-border-subtle))
    );
    stroke-linecap: butt;
    transition: stroke var(--war-spinner-transition, var(--war-duration-slow))
      ease-out;
  }
  .ring .segment.active {
    stroke: var(--war-spinner-arc-stroke, currentColor);
  }
  @keyframes war-spinner-spin {
    from {
      transform: rotate(-90deg);
    }
    to {
      transform: rotate(270deg);
    }
  }
  @keyframes war-spinner-breathe {
    0% {
      stroke-dasharray: 1 100;
      stroke-dashoffset: 0;
    }
    50% {
      stroke-dasharray: var(--war-spinner-arc, 25) 100;
      stroke-dashoffset: -15;
    }
    100% {
      stroke-dasharray: 1 100;
      stroke-dashoffset: -99;
    }
  }
`;

/** Stroke width is in viewBox units, so it scales with the spinner size. */
function strokeStyleMap(ctx: SpinnerContext): Readonly<Record<string, string | undefined>> {
  const width =
    ctx.strokeWidth === DEFAULT_STROKE
      ? `var(--war-spinner-stroke-width, ${DEFAULT_STROKE})`
      : String(ctx.strokeWidth);
  return {
    'stroke-width': width,
    '--war-spinner-cap': ctx.strokeCap,
    '--war-spinner-arc-stroke':
      ctx.gradient && ctx.gradientStops.length > 0
        ? `url(#${ctx.gradientId})`
        : undefined,
  };
}

function renderGradient(ctx: SpinnerContext) {
  if (!ctx.gradient || ctx.gradientStops.length === 0) return nothing;
  const stops =
    ctx.gradientStops.length === 1
      ? [ctx.gradientStops[0] as string, ctx.gradientStops[0] as string]
      : ctx.gradientStops;
  return svg`<defs>
    <linearGradient
      id=${ctx.gradientId}
      gradientUnits="userSpaceOnUse"
      x1="0"
      y1="0"
      x2="100"
      y2="0"
      gradientTransform=${`rotate(${ctx.gradientAngle} 50 50)`}
    >
      ${stops.map(
        (color, index) =>
          svg`<stop
            offset=${`${(index / (stops.length - 1)) * 100}%`}
            stop-color=${color}
          ></stop>`,
      )}
    </linearGradient>
  </defs>`;
}

/** Ring: indeterminate arc, determinate progress ring or segmented ring. */
export function renderRing(ctx: SpinnerContext) {
  if (ctx.segments > 0) return renderSegments(ctx);
  const determinate = ctx.fraction !== undefined;
  const length = determinate
    ? (ctx.fraction ?? 0) * AT_FULL
    : (ctx.arcLength / 360) * AT_FULL;
  const arcClass = [
    'arc',
    length <= 0 ? 'empty' : '',
    !determinate && ctx.breathe ? 'breathe' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const radius = ringRadius(ctx.strokeWidth);
  return html`<svg
    part="ring indicator"
    class=${determinate ? 'ring' : 'ring turning'}
    style=${styleMap(strokeStyleMap(ctx))}
    viewBox="0 0 100 100"
    aria-hidden="true"
    focusable="false"
  >
    ${renderGradient(ctx)}
    ${ctx.track
      ? svg`<circle
          class="track"
          part="track"
          cx="50"
          cy="50"
          r=${radius}
          style=${styleMap({ 'stroke-opacity': String(ctx.trackOpacity) })}
        ></circle>`
      : nothing}
    ${svg`<circle
      part="progress-arc"
      class=${arcClass}
      cx="50"
      cy="50"
      r=${radius}
      pathLength=${AT_FULL}
      style=${styleMap({
        'stroke-dasharray': `${length} ${AT_FULL}`,
        '--war-spinner-dash-offset': String(AT_FULL - length),
      })}
    ></circle>`}
  </svg>`;
}

function renderSegments(ctx: SpinnerContext) {
  const step = 360 / ctx.segments;
  const arc = Math.max(step - ctx.segmentGap, 0.5);
  const radius = ringRadius(ctx.strokeWidth);
  return html`<svg
    part="ring indicator"
    class="ring"
    style=${styleMap(strokeStyleMap(ctx))}
    viewBox="0 0 100 100"
    aria-hidden="true"
    focusable="false"
  >
    ${renderGradient(ctx)}
    ${Array.from({ length: ctx.segments }, (_, index) =>
      svg`<circle
        class=${index < ctx.activeSegments ? 'segment active' : 'segment'}
        cx="50"
        cy="50"
        r=${radius}
        pathLength="360"
        style=${styleMap({
          'stroke-dasharray': `${arc} 360`,
          'stroke-dashoffset': String(-(index * step + (step - arc) / 2)),
        })}
      ></circle>`,
    )}
  </svg>`;
}
