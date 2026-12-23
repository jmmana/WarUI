import { css } from 'lit';

/** Second block of the audioPlayerStyles styles. */
export const audioPlayerStylesMore = css`
  .hover-time {
    position: absolute;
    inset-block-start: -1.5rem;
    font-size: 0.75rem;
  }
  .row,
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-audio-controls-gap);
  }
  .btn,
  .time,
  select {
    min-inline-size: var(--war-audio-control-size);
    min-block-size: var(--war-audio-control-size);
    background: transparent;
    color: inherit;
    border: 1px solid transparent;
    border-radius: var(--war-audio-radius);
    font: inherit;
    cursor: pointer;
  }
  .btn.primary {
    inline-size: var(--war-audio-play-size);
    block-size: var(--war-audio-play-size);
    border-radius: 50%;
    background: var(--war-audio-accent);
    color: var(--war-color-on-primary, var(--war-audio-bg));
  }
  :host([play-button-style='solid-rounded']) .btn.primary {
    border-radius: var(--war-audio-radius);
  }
  :host([play-button-style='soft']) .btn.primary,
  :host([play-button-style='ghost']) .btn.primary {
    background: transparent;
    color: var(--war-audio-accent);
  }
  .volume {
    inline-size: 6rem;
    accent-color: var(--war-audio-accent);
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  :host(:lang(ar)),
  :host(:lang(he)) {
    line-height: 1.7;
  }
  :host(:lang(ja)),
  :host(:lang(zh)),
  :host(:lang(ko)) {
    line-height: 1.8;
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
  @container (max-width: 360px) {
    .volume {
      display: none;
    }
    .root {
      padding: 0.5rem;
    }
  }
  @media (max-width: 320px) {
    .controls {
      justify-content: center;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spin,
    .marquee {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .wave rect {
      fill: CanvasText;
    }
    .wave rect.played {
      fill: Highlight;
    }
    .fill,
    .thumb {
      background: Highlight;
      forced-color-adjust: none;
    }
    .track {
      border: 1px solid CanvasText;
    }
  }
  @media print {
    :host([print-mode='summary-card']) .controls,
    :host([print-mode='summary-card']) .timeline {
      display: none;
    }
  }
`;
