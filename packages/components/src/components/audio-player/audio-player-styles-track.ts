import { css } from 'lit';

export const audioPlayerTrackStyles = css`
  .timeline {
    position: relative;
    direction: ltr;
  }
  :host([mirror-timeline]) .timeline {
    direction: inherit;
  }
  .wave {
    inline-size: 100%;
    block-size: 2.5rem;
    display: block;
  }
  .wave rect {
    fill: var(--war-audio-wave-unplayed);
  }
  .wave rect.played {
    fill: var(--war-audio-wave-played);
  }
  .track {
    position: relative;
    block-size: var(--war-audio-track-height);
    background: var(--war-audio-border-color);
    border-radius: 999px;
    margin-block: 0.5rem;
    cursor: pointer;
  }
  .track:focus-visible,
  button:focus-visible,
  select:focus-visible,
  input:focus-visible {
    outline: 3px solid var(--war-audio-focus-ring-color);
    outline-offset: var(--war-audio-focus-ring-offset);
  }
  .buffer,
  .fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    border-radius: inherit;
  }
  .buffer {
    inline-size: var(--_buffered, 0%);
    background: var(--war-audio-wave-unplayed);
  }
  .fill {
    inline-size: var(--_progress, 0%);
    background: var(--war-audio-accent);
  }
  .thumb {
    position: absolute;
    inset-inline-start: var(--_progress, 0%);
    inset-block-start: 50%;
    inline-size: 0.875rem;
    block-size: 0.875rem;
    transform: translate(-50%, -50%);
    background: var(--war-audio-accent);
    border-radius: 50%;
  }
  :host([thumb-shape='pill']) .thumb {
    border-radius: 999px;
    inline-size: 1.25rem;
  }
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
`;
