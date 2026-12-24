import { css } from 'lit';

/** The control bar and its sliders. */
export const controlsStyles = css`
  .controls {
    position: absolute;
    inset-inline: 0.5rem;
    inset-block-end: 0.5rem;
    display: grid;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--_radius);
    background: var(--_surface);
    transition:
      opacity 0.2s ease,
      translate 0.2s ease;
  }
  .frame[data-idle] {
    cursor: none;
  }
  .frame[data-idle] .controls {
    opacity: 0;
    translate: 0 0.5rem;
    pointer-events: none;
  }
  .frame:not([data-idle]):has(.controls) .center {
    inset-block-end: 4.5rem;
  }
  .progress {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.125rem;
    min-inline-size: 0;
  }
  .spacer {
    flex: 1;
  }
  .control {
    display: grid;
    place-items: center;
    min-inline-size: 2.25rem;
    block-size: 2.25rem;
    padding: 0;
    border: 0;
    border-radius: 0.375rem;
    background: transparent;
    color: inherit;
  }
  .control:hover {
    background: var(--war-color-border-subtle, var(--war-color-border));
  }
  .control[aria-pressed='true'] {
    color: var(--_accent);
    box-shadow: inset 0 -2px var(--_accent);
  }
  select.control {
    font: inherit;
    font-size: 0.8125rem;
    text-align: center;
    cursor: pointer;
  }
  .speed {
    inline-size: 4rem;
  }
  .language {
    inline-size: 6.5rem;
    min-inline-size: 0;
  }
  option {
    background: var(--_surface);
    color: var(--_text);
  }
  .volume {
    inline-size: 5rem;
    min-inline-size: 0;
    accent-color: var(--_accent);
    cursor: pointer;
  }
  .time {
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .live {
    color: var(--_accent);
    font-weight: 700;
    text-transform: uppercase;
  }
  .timeline {
    flex: 1;
    min-inline-size: 0;
    position: relative;
    block-size: 1.5rem;
  }
  .rail {
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc(50% - 0.1875rem);
    block-size: 0.375rem;
    border-radius: 999px;
    overflow: hidden;
    background: var(--war-color-border);
  }
  .rail > span {
    position: absolute;
    inset-block: 0;
  }
  .buffered {
    background: var(--war-color-on-surface-subtle, var(--war-color-border));
    opacity: 0.5;
  }
  .played {
    left: 0;
    background: var(--_accent);
  }
  .chapter {
    inline-size: 3px;
    translate: -50% 0;
    background: var(--_surface);
  }
  .seek {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    appearance: none;
    background: transparent;
    cursor: pointer;
  }
  .seek::-webkit-slider-thumb {
    appearance: none;
    inline-size: 0.875rem;
    block-size: 0.875rem;
    border: 0;
    border-radius: 50%;
    background: var(--_accent);
  }
  .seek::-moz-range-thumb {
    inline-size: 0.875rem;
    block-size: 0.875rem;
    border: 0;
    border-radius: 50%;
    background: var(--_accent);
  }
  .seek:disabled {
    cursor: default;
  }
  .preview {
    position: absolute;
    inset-block-end: 100%;
    display: grid;
    justify-items: center;
    padding: 0.125rem 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.25rem;
    background: var(--_surface);
    font-size: 0.75rem;
    white-space: nowrap;
    translate: -50% 0;
    pointer-events: none;
  }
  @container (max-width: 30rem) {
    .volume {
      display: none;
    }
    .language {
      inline-size: 4.5rem;
    }
    .speed {
      inline-size: 3.5rem;
    }
  }
  @container (max-width: 26rem) {
    .pip-button {
      display: none;
    }
  }
  @container (max-width: 19rem) {
    .speed {
      display: none;
    }
  }
  @media (pointer: coarse) {
    .control {
      min-inline-size: 2.5rem;
      block-size: 2.5rem;
    }
    .volume {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .controls {
      transition: none;
    }
    .frame[data-idle] .controls {
      translate: none;
    }
  }
  @media (forced-colors: active) {
    .played {
      background: Highlight;
    }
    .rail {
      border: 1px solid CanvasText;
    }
  }
`;
