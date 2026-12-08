import { css } from 'lit';

export const progressBarStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    font-size: var(--war-progress-bar-font-size, inherit);
  }
  :host([hidden]),
  :host([data-hidden]) {
    display: none;
  }
  .head,
  .meta,
  .legend,
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs) var(--war-space-md);
    align-items: baseline;
  }
  .head {
    justify-content: space-between;
    margin-block-end: var(--war-space-xs);
  }
  .heading {
    font-weight: var(--war-font-weight-semibold);
  }
  .description,
  .meta,
  .caption {
    color: var(--war-color-on-surface-subtle);
    font-size: var(--war-font-size-sm);
  }
  .value {
    font-variant-numeric: tabular-nums;
  }
  .track {
    position: relative;
    overflow: hidden;
    block-size: var(--war-progress-bar-track-size, var(--war-space-sm));
    border-radius: var(--war-progress-bar-radius, var(--war-radius-full));
    background: var(--war-progress-bar-track, var(--war-color-border-subtle));
  }
  :host([size='sm']) .track {
    block-size: var(--war-progress-bar-track-size, var(--war-space-xs));
  }
  :host([size='lg']) .track,
  :host([text-position='inside']) .track {
    block-size: var(--war-progress-bar-track-size, var(--war-space-md));
  }
  :host([text-position='inside']) .track {
    min-block-size: 1.5em;
  }
  :host([density='compact']) .head {
    margin: 0;
  }
  :host([density='compact']) .track {
    block-size: var(--war-progress-bar-track-size, var(--war-space-xs));
  }
  :host([density='comfortable']) .head {
    margin-block-end: var(--war-space-md);
  }
  :host([interactive]) .track {
    overflow: visible;
    cursor: pointer;
    touch-action: none;
  }
  :host([interactive]) .track::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    inset-block: calc(50% - 22px);
  }
  .track:focus-visible,
  button:focus-visible,
  .marker:focus-visible,
  .part:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  .fill,
  .buffer,
  .range,
  .part,
  .zone {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    transition:
      inline-size var(--war-progress-bar-duration, 180ms)
        var(--war-progress-bar-easing, ease),
      inset-inline-start var(--war-progress-bar-duration, 180ms)
        var(--war-progress-bar-easing, ease);
  }
  .fill {
    display: block;
    border-radius: inherit;
    background: var(--war-progress-bar-fill, var(--war-color-primary));
  }
  .buffer,
  .range {
    background: var(
      --war-progress-bar-buffer,
      var(--war-color-primary-container)
    );
  }
  .zone {
    opacity: 0.25;
  }
  .marker,
  .target,
  .limit {
    position: absolute;
    inset-block: 0;
    inline-size: 3px;
    background: var(--war-color-on-surface);
  }
  .limit {
    background: var(--war-color-danger);
  }
  .inside {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: var(--war-font-size-xs);
    line-height: 1;
  }
  .inside span {
    padding-inline: var(--war-space-xs);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  :host([status='error']) .fill {
    background: var(--war-progress-bar-error-color, var(--war-color-danger));
  }
  :host([data-state='complete']) .fill {
    background: var(--war-progress-bar-success-color, var(--war-color-success));
  }
  :host([status='paused']) .fill,
  :host([status='cancelled']) .fill,
  :host([disabled]) .fill {
    background: var(--war-color-on-surface-subtle);
  }
  :host([disabled]) {
    opacity: 0.5;
  }
  .status {
    margin-block-start: var(--war-space-xs);
    color: var(--war-progress-bar-error-color, var(--war-color-danger));
  }
  .note {
    margin-block-start: var(--war-space-xs);
  }
  .track[data-indeterminate] .fill {
    inline-size: 35%;
    animation: slide 1.4s ease-in-out infinite;
  }
  :host([indeterminate-style='pulse']) .track[data-indeterminate] .fill {
    inline-size: 100%;
    animation-name: pulse;
  }
  :host([indeterminate-style='stripes']) .track[data-indeterminate] .fill {
    inline-size: 100%;
    animation: stripes 1s linear infinite;
  }
  :host([striped]) .fill,
  :host([indeterminate-style='stripes']) .track[data-indeterminate] .fill,
  :host([pattern]) .part:nth-of-type(2n) {
    background-image: repeating-linear-gradient(
      45deg,
      transparent 0 6px,
      var(--war-color-surface) 6px 9px
    );
    background-size: 17px 17px;
  }
  :host([striped][animated]) .fill {
    animation: stripes 1s linear infinite;
  }
  :host([pattern]) .part:nth-of-type(3n) {
    background-image: radial-gradient(
      var(--war-color-surface) 2px,
      transparent 2px
    );
    background-size: 6px 6px;
  }
  :host([gradient]) .fill {
    background: linear-gradient(
      90deg,
      var(--war-progress-bar-fill, var(--war-color-primary)),
      var(--war-color-success)
    );
  }
  :host([shimmer]) .track::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(
      90deg,
      transparent,
      var(--war-color-surface),
      transparent
    );
    opacity: 0.5;
    animation: shimmer 1.6s linear infinite;
  }
  :host([pulse]) .fill {
    animation: pulse 1.2s ease-in-out infinite;
  }
  :host([celebrate][data-state='complete']) .track {
    animation: celebrate 600ms ease 2;
  }
  :host([data-document-hidden]) * {
    animation-play-state: paused !important;
  }
  :host([shape='top']) {
    position: fixed;
    inset-block-start: 0;
    inset-inline: 0;
    z-index: 1000;
  }
  :host([shape='top']) .track {
    block-size: var(--war-progress-bar-track-size, 3px);
    border-radius: 0;
  }
  .cells {
    display: flex;
    gap: var(--war-space-xs);
    background: none;
  }
  .cell {
    flex: 1;
    min-inline-size: 0;
    background: var(--war-progress-bar-track, var(--war-color-border-subtle));
    border-radius: var(--war-radius-sm);
  }
  .cell[data-filled] {
    background: var(--war-progress-bar-fill, var(--war-color-primary));
  }
  .steps {
    display: flex;
    gap: var(--war-space-xs);
    margin: var(--war-space-xs) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--war-font-size-sm);
  }
  .steps li {
    flex: 1;
    min-inline-size: 0;
  }
  .steps [aria-current] {
    font-weight: var(--war-font-weight-semibold);
  }
  svg {
    display: block;
    inline-size: var(--war-progress-bar-circle-size, 6rem);
    max-inline-size: 100%;
    fill: none;
    stroke-linecap: round;
  }
  .arc-track {
    stroke: var(--war-progress-bar-track, var(--war-color-border-subtle));
  }
  .arc {
    stroke: var(--war-progress-bar-fill, var(--war-color-primary));
    transition: stroke-dasharray var(--war-progress-bar-duration, 180ms);
  }
  svg[data-indeterminate] {
    animation: spin 1.4s linear infinite;
  }
  .legend {
    margin: var(--war-space-xs) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--war-font-size-sm);
  }
  .swatch {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: var(--war-space-xs);
  }
  button {
    min-block-size: 44px;
    min-inline-size: 44px;
    font: inherit;
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
  }
  bdi {
    unicode-bidi: isolate;
  }
  :host([orientation='vertical']) {
    display: inline-block;
    container-type: normal;
  }
  :host([orientation='vertical']) .track {
    writing-mode: vertical-lr;
    direction: rtl;
    inline-size: var(--war-progress-bar-length, 8rem);
  }
  @container (max-width: 12rem) {
    .meta,
    .legend,
    .description,
    .caption {
      display: none;
    }
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :host([contrast='high']) .track {
    border: 2px solid var(--war-color-on-surface);
  }
  :host([contrast='high']) .fill {
    background: var(--war-color-on-surface);
  }
  @keyframes slide {
    from {
      inset-inline-start: -35%;
    }
    to {
      inset-inline-start: 100%;
    }
  }
  @keyframes pulse {
    50% {
      opacity: 0.4;
    }
  }
  @keyframes stripes {
    to {
      background-position: 17px 0;
    }
  }
  @keyframes shimmer {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(100%);
    }
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  @keyframes celebrate {
    50% {
      scale: 1.02 1.6;
    }
  }
  @media (forced-colors: active) {
    .track,
    .cell {
      border: 1px solid CanvasText;
    }
    .fill,
    .part,
    .cell[data-filled],
    .marker,
    .target,
    .limit {
      background: Highlight;
      forced-color-adjust: none;
    }
    .arc {
      stroke: Highlight;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before {
      transition: none !important;
      animation: none !important;
    }
    .track[data-indeterminate] .fill {
      inset-inline-start: 32.5%;
    }
  }
`;
