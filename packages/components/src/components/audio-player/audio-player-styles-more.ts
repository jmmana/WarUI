import { css } from 'lit';

/** Second block of the audioPlayerStyles styles. */
export const audioPlayerStylesMore = css`
  :host([thumb-shape='bar']) .thumb {
    border-radius: 1px;
    inline-size: 0.25rem;
    block-size: 1.25rem;
  }
  :host([thumb-shape='none']) .thumb,
  :host([show-thumb-on-hover]) .thumb {
    opacity: 0;
  }
  :host([show-thumb-on-hover]) .track:hover .thumb {
    opacity: 1;
  }
  .tick {
    position: absolute;
    inset-block: -2px;
    inline-size: 2px;
    background: var(--war-audio-fg);
  }
  .pin {
    position: absolute;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 50%;
    border: 0;
    background: var(--war-audio-accent);
  }
  .hover-time {
    position: absolute;
    inset-block-start: -1.5rem;
    font-size: 0.75rem;
  }
  .spinner {
    position: absolute;
    inset-inline-end: 0;
    inset-block-start: 0;
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid var(--war-audio-border-color);
    border-block-start-color: var(--war-audio-accent);
    border-radius: 50%;
    animation: spin 1s linear infinite;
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
  .captions {
    text-align: center;
  }
  .transcript,
  .queue {
    max-block-size: 12rem;
    overflow: auto;
  }
  li[data-active='true'] {
    font-weight: 700;
    border-inline-start: 3px solid var(--war-audio-accent);
  }
  li[data-hit='true'] {
    text-decoration: underline;
  }
  .word.on {
    background: var(--war-audio-accent);
    color: var(--war-audio-bg);
  }
  .meter.clip {
    color: var(--war-color-danger, var(--war-audio-accent));
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .v-compact .meta,
  .v-minimal .meta,
  .v-minimal .art {
    display: none;
  }
  .v-card {
    justify-items: center;
    text-align: center;
  }
  :host([variant='floating']) {
    position: fixed;
    inset-inline: 0.5rem;
    inset-block-end: 0.5rem;
    z-index: 10;
  }
  :host([voice-note]) .root {
    border-radius: 1rem 1rem 1rem 0.25rem;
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
    .volume,
    .speed,
    .head .badge {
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
    .spinner,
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
    :host([print-mode='hide']) {
      display: none;
    }
    :host([print-mode='summary-card']) .controls,
    :host([print-mode='summary-card']) .timeline {
      display: none;
    }
  }
`;
