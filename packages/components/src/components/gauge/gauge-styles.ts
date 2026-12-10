import { css, unsafeCSS } from 'lit';

const forced = (scope: string) => `
  ${scope} [part~='track'] { fill: Canvas; stroke: CanvasText; stroke-width: 1; }
  ${scope} [part~='fill'], ${scope} [part~='range'] { fill: Highlight; forced-color-adjust: none; }
  ${scope} [part~='needle'], ${scope} [part~='thumb'], ${scope} [part~='tick'] { fill: CanvasText; stroke: CanvasText; }
  ${scope} [part~='badge'] { border: 1px solid CanvasText; }
`;

export const gaugeStyles = css`
  :host {
    display: inline-block;
    position: relative;
    inline-size: var(--war-gauge-size, 12rem);
    color: var(--war-gauge-text-color, var(--war-color-on-surface));
    font-family: var(--war-gauge-font-family, var(--war-font-family));
    --_tone: var(--war-color-primary);
    vertical-align: top;
  }
  :host([hidden]) {
    display: none;
  }
  :host([data-size='sm']) {
    --war-gauge-size: 7rem;
    font-size: 0.75rem;
  }
  :host([data-size='lg']) {
    --war-gauge-size: 18rem;
    font-size: 1.125rem;
  }
  :host([data-size='xl']) {
    --war-gauge-size: 24rem;
    font-size: 1.375rem;
  }
  :host([responsive]) {
    display: block;
    inline-size: 100%;
  }
  :host([color='success']) {
    --_tone: var(--war-color-success);
  }
  :host([color='warning']) {
    --_tone: var(--war-color-warning);
  }
  :host([color='danger']) {
    --_tone: var(--war-color-danger);
  }
  :host([color='info']) {
    --_tone: var(--war-color-info);
  }
  :host([color='neutral']) {
    --_tone: var(--war-color-secondary);
  }
  [part~='base'] {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25em;
    padding: var(--war-gauge-padding, 0);
    border-radius: 0.5rem;
  }
  [part~='base']:focus-visible {
    outline: var(--war-gauge-focus-ring-width, 2px) solid
      var(--war-gauge-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: var(--war-gauge-focus-ring-offset, 2px);
  }
  :host([surface='solid']) [part~='base'] {
    background: var(--war-color-surface);
    box-shadow: 0 1px 4px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
    padding: var(--war-gauge-padding, 0.75rem);
  }
  :host([surface='glass']) [part~='base'] {
    background: color-mix(in srgb, var(--war-color-surface) 55%, transparent);
    backdrop-filter: blur(var(--war-gauge-surface-blur, 8px));
    border: 1px solid
      color-mix(in srgb, var(--war-color-on-surface) 18%, transparent);
    padding: var(--war-gauge-padding, 0.75rem);
  }
  [part~='plot'] {
    position: relative;
    inline-size: 100%;
    touch-action: none;
  }
  :host([data-interactive]) [part~='plot'] {
    cursor: pointer;
    padding: var(--war-gauge-hit-slop, 0);
    min-inline-size: 2.75rem;
    min-block-size: 2.75rem;
  }
  :host([clickable]) [part~='base'] {
    cursor: pointer;
  }
  :host([disabled]) {
    opacity: 0.5;
  }
  :host([disabled]) [part~='plot'],
  :host([readonly]) [part~='plot'] {
    cursor: default;
  }
  [part~='canvas'] {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    pointer-events: none;
  }
  svg {
    display: block;
    inline-size: 100%;
    block-size: auto;
    overflow: visible;
  }
  :host([data-linear='vertical']) svg {
    block-size: 12em;
  }
  [part~='track'] {
    fill: var(
      --war-gauge-track-color,
      color-mix(in srgb, var(--war-color-on-surface) 14%, transparent)
    );
  }
  [part~='fill'] {
    fill: var(--war-gauge-fill-color, var(--_tone));
    transition: fill var(--war-gauge-color-transition-duration, 200ms);
  }
  [part~='needle'] {
    transition:
      fill var(--war-gauge-color-transition-duration, 200ms),
      stroke var(--war-gauge-color-transition-duration, 200ms);
    fill: var(--war-gauge-needle-color, var(--war-color-on-surface));
    stroke: var(--war-gauge-needle-color, var(--war-color-on-surface));
  }
  [part~='thumb'] {
    fill: var(--war-gauge-thumb-color, var(--war-color-surface));
    stroke: var(--war-gauge-fill-color, var(--_tone));
  }
  [part~='tick'] {
    stroke: var(--war-gauge-tick-color, var(--war-color-on-surface));
  }
  [part~='tick-label'] {
    fill: var(--war-gauge-subtext-color, var(--war-color-on-surface));
    font-size: var(--war-gauge-tick-font-size, 9px);
  }
  [part~='ring-guide'] {
    fill: none;
    stroke: color-mix(in srgb, var(--war-color-on-surface) 14%, transparent);
    stroke-dasharray: 2 3;
  }
  [part~='center'] {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    transform: translate(-50%, -50%);
    inline-size: var(--war-gauge-inner-width);
    min-block-size: 1em;
    pointer-events: none;
  }
  [part~='center'] ::slotted(*) {
    pointer-events: auto;
  }
  :host([data-linear]) [part~='center'] {
    position: static;
    transform: none;
    inline-size: auto;
  }
  [part~='value'] {
    font-size: var(--war-gauge-value-size, 1.75em);
    font-weight: 700;
    white-space: nowrap;
    line-height: 1.1;
  }
  [part~='unit'] {
    font-size: 0.55em;
    font-weight: 500;
    color: var(--war-gauge-subtext-color, inherit);
  }
  [part~='label'] {
    font-weight: 600;
    text-align: center;
  }
  [part~='sublabel'] {
    font-size: 0.8em;
    color: var(--war-gauge-subtext-color, inherit);
  }
  [part~='badge'] {
    font-size: 0.75em;
    padding: 0 0.5em;
    border-radius: 999px;
    background: color-mix(
      in srgb,
      var(--_badge, var(--_tone)) 20%,
      transparent
    );
  }
  [part~='minmax'],
  [part~='legend'] {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.25em 0.75em;
    font-size: 0.75em;
    align-self: stretch;
  }
  [part~='legend'] {
    justify-content: center;
  }
  [part~='swatch'] {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: 0.25em;
    border-radius: 2px;
  }
  [part~='tooltip'] {
    position: absolute;
    inset-block-end: 100%;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: max-content;
    padding: 0.125em 0.5em;
    border-radius: 0.25rem;
    background: var(--war-color-on-surface);
    color: var(--war-color-surface);
    font-size: 0.75em;
    z-index: 2;
  }
  :host([tooltip-placement='bottom']) [part~='tooltip'] {
    inset-block: 100% auto;
  }
  table {
    border-collapse: collapse;
    font-size: 0.8em;
  }
  td,
  th {
    border: 1px solid currentColor;
    padding: 0.125em 0.5em;
  }
  button {
    font: inherit;
    font-size: 0.75em;
  }
  .busy {
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .busy {
      animation: none;
    }
    [part~='fill'] {
      transition: none;
    }
  }
  @media print {
    [part~='base'] {
      break-inside: avoid;
      box-shadow: none;
      backdrop-filter: none;
      print-color-adjust: exact;
    }
    [part~='tooltip'],
    button {
      display: none;
    }
  }
  :host([print-preview]) [part~='base'] {
    box-shadow: none;
    backdrop-filter: none;
  }
  :host([print-preview]) [part~='tooltip'],
  :host([print-preview]) button {
    display: none;
  }
  @media (forced-colors: active) {
    ${unsafeCSS(forced(''))}
  }
  ${unsafeCSS(forced(':host([forced-colors])'))}
`;
