import { css } from 'lit';

/** Indeterminate, stripes, block segments, gradient, circular arc, and motion styles for WarProgressBar. */
export const progressEffectStyles = css`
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
  .legend {
    margin: var(--war-space-xs) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--war-font-size-sm);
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
  @keyframes celebrate {
    50% {
      scale: 1.02 1.6;
    }
  }
  @media (forced-colors: active) {
    .track {
      border: 1px solid CanvasText;
    }
    .fill,
    .part,
    .marker,
    .target,
    .limit {
      background: Highlight;
      forced-color-adjust: none;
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
