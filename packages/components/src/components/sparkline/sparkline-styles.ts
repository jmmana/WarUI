import { css } from 'lit';

export const sparklineStyles = css`
  :host {
    display: inline-flex;
    flex-direction: column;
    gap: 0.125rem;
    position: relative;
    inline-size: var(--war-sparkline-width, 8rem);
    color: var(--war-sparkline-color, inherit);
    background: var(--war-sparkline-background, transparent);
    vertical-align: middle;
  }
  :host([size='sm']) {
    --war-sparkline-width: 5rem;
    --war-sparkline-height: 1.25rem;
  }
  :host([size='lg']) {
    --war-sparkline-width: 14rem;
    --war-sparkline-height: 4rem;
  }
  :host([density='compact']) {
    --war-sparkline-height: 1.5rem;
    gap: 0;
  }
  :host([density='spacious']) {
    --war-sparkline-height: 3rem;
    padding: 0.5rem;
  }
  :host([inline]) {
    --war-sparkline-width: 5em;
    --war-sparkline-height: 1em;
    vertical-align: -0.125em;
  }
  :host([decorative]) {
    pointer-events: none;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  [part='plot'] {
    position: relative;
    flex: 1 1 auto;
    min-inline-size: 0;
    block-size: var(--war-sparkline-height, 2rem);
    touch-action: pan-y;
  }
  [part='plot'].scrubbing {
    touch-action: none;
  }
  svg,
  canvas {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: var(--war-sparkline-overflow, visible);
  }
  path {
    vector-effect: non-scaling-stroke;
    stroke-linejoin: var(--war-sparkline-stroke-linejoin, round);
    stroke-linecap: var(--war-sparkline-stroke-linecap, round);
  }
  [part~='line'] {
    stroke-width: var(--war-sparkline-stroke-width, 1.5px);
    stroke-dasharray: var(--war-sparkline-stroke-dasharray, none);
  }
  [part~='area'] {
    fill-opacity: var(--war-sparkline-area-opacity, 0.2);
  }
  [part~='band'] {
    fill-opacity: var(--war-sparkline-band-opacity, 0.18);
  }
  [part~='active-marker'] {
    fill: var(--war-sparkline-focus-fill, var(--war-color-surface));
    stroke: var(--war-sparkline-focus-color, var(--war-color-focus-ring));
    stroke-width: var(--war-sparkline-focus-width, 2px);
  }
  :host([data-crisp]) svg {
    shape-rendering: crispEdges;
  }
  :host([data-transition]) path {
    transition:
      fill var(--war-sparkline-transition, 300ms),
      stroke var(--war-sparkline-transition, 300ms);
  }
  :host([data-animate]) [part='data'] {
    animation: war-spark-in var(--war-sparkline-motion-duration, 400ms) ease-out;
  }
  @keyframes war-spark-in {
    from {
      opacity: 0.2;
    }
  }
  .label {
    font-size: var(--war-sparkline-label-size, 0.75em);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-inline-size: var(--war-sparkline-label-width, 8em);
    unicode-bidi: isolate;
  }
  .label.wrap {
    white-space: normal;
  }
  [part='trend'] {
    font-size: 0.75em;
    white-space: nowrap;
  }
  [part='legend'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-size: 0.7em;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .swatch {
    display: inline-block;
    inline-size: 0.7em;
    block-size: 0.7em;
    margin-inline-end: 0.25em;
  }
  [part='tooltip'] {
    position: fixed;
    z-index: var(--war-z-index-tooltip, 1000);
    pointer-events: none;
    padding: 0.125rem 0.375rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-sparkline-tooltip-radius, 0.25rem);
    background: var(
      --war-sparkline-tooltip-background,
      var(--war-color-surface)
    );
    color: var(--war-sparkline-tooltip-color, var(--war-color-on-surface));
    font-size: 0.75rem;
  }
  .tip {
    white-space: pre;
    unicode-bidi: plaintext;
  }
  [part='empty'] {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7em;
    color: var(--war-color-on-surface-subtle);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  table {
    border-collapse: collapse;
    font-size: 0.75em;
  }
  th,
  td {
    border: 1px solid var(--war-color-border-subtle);
    padding: 0 0.375rem;
    text-align: start;
  }
  button {
    font: inherit;
    font-size: 0.7em;
    color: inherit;
    background: transparent;
    border: 1px solid var(--war-color-border);
    border-radius: 0.25rem;
    align-self: start;
  }
  :host([contrast-mode='more']),
  :host([theme='high-contrast']) {
    --war-sparkline-stroke-width: 3px;
  }
  :host([contrast-mode='forced']) {
    --war-sparkline-stroke-width: 3px;
    --war-sparkline-area-opacity: 0.4;
    forced-color-adjust: none;
    color: CanvasText;
    background: Canvas;
  }
  :host([contrast-mode='forced']) path[stroke]:not([stroke='none']) {
    stroke: CanvasText;
  }
  :host([contrast-mode='forced']) path[fill]:not([fill='none']) {
    fill: CanvasText;
  }
  @media (forced-colors: active) {
    :host {
      --war-sparkline-stroke-width: 2.5px;
      color: CanvasText;
    }
    path[stroke]:not([stroke='none']) {
      stroke: CanvasText;
    }
    path[fill]:not([fill='none']) {
      fill: CanvasText;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-respect-motion]) [part='data'] {
      animation: none;
    }
    :host([data-respect-motion]) path {
      transition: none;
    }
  }
`;
