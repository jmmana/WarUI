import { css } from 'lit';

/** Urgency, finished state and visually hidden announcement of the countdown. */
export const countdownStateStyles = css`
  :host([hidden]) {
    display: none;
  }
  [part='percent'] {
    font-size: 0.8em;
    margin-inline-end: 0.4em;
  }
  [part='unit'] {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  :host(:not([layout='cards'])) [part='unit'] {
    flex-direction: row;
    gap: 0.2em;
  }
  [part='separator'] {
    padding-inline: 0.1em;
  }
  [part='unit-label'] {
    font-size: 0.6em;
    opacity: 0.75;
  }
  [data-layout='cards'] [part='value'] {
    display: inline-flex;
    gap: var(--war-space-xs);
  }
  [data-layout='cards'] [part='unit'] {
    min-inline-size: 3.5ch;
    padding: var(--war-space-xs);
    border: var(--war-border-width) solid currentColor;
    border-radius: var(--war-radius-md);
  }
  [part='base'][data-urgency='warning'] {
    color: var(--war-color-warning);
  }
  [part='base'][data-urgency='danger'] {
    color: var(--war-color-danger);
  }
  [part='base'][data-state='finished'] [part='finished'] {
    font-weight: 600;
  }
  :host([compact]) {
    display: inline;
    font-size: inherit;
  }
  :host([compact]) [part='base'] {
    display: inline;
  }
  [part='progress'][data-kind='bar'] {
    display: block;
    block-size: 0.25em;
    margin-block-start: 0.25em;
    border-radius: 999px;
    background: var(--war-color-surface-variant, currentColor);
    overflow: hidden;
  }
  [part='progress-fill'] {
    display: block;
    block-size: 100%;
    background: currentColor;
    transition: inline-size var(--war-countdown-animation-duration, 200ms)
      linear;
  }
  [part='progress'][data-kind='ring'] {
    inline-size: 2.5em;
    block-size: 2.5em;
    transform: rotate(-90deg);
  }
  [part='progress'] circle {
    fill: none;
    stroke-width: 3;
  }
  [part='progress'] .track {
    stroke: var(--war-color-surface-variant, currentColor);
    opacity: 0.4;
  }
  [part='progress'] .fill {
    stroke: currentColor;
  }
  .digit {
    display: inline-block;
  }
  .anim.roll .digit {
    animation: war-countdown-roll
      var(--war-countdown-animation-duration, 200ms) ease-out;
  }
  .anim.flip .digit {
    animation: war-countdown-flip
      var(--war-countdown-animation-duration, 200ms) ease-out;
  }
  @keyframes war-countdown-roll {
    from {
      transform: translateY(-60%);
      opacity: 0;
    }
  }
  @keyframes war-countdown-flip {
    from {
      transform: rotateX(90deg);
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .digit {
      animation: none !important;
    }
  }
  [part='announcement'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
