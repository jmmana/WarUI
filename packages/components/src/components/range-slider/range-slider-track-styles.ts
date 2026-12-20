import { css } from 'lit';

export const rangeSliderTrackStyles = css`
  .tick {
    position: absolute;
    inset-block: 0;
    inset-inline-start: var(--s);
    inline-size: var(--w, 0);
  }
  .fill {
    background: var(--_primary);
    border-radius: var(--_radius);
    cursor: inherit;
  }
  :host([drag-range]) .fill {
    cursor: grab;
  }
  .segment[data-tone='info'] {
    background: var(--war-color-info, var(--_theme-info));
  }
  .segment[data-tone='success'] {
    background: var(--war-color-success, var(--_theme-success));
  }
  .segment[data-tone='warning'] {
    background: var(--war-color-warning, var(--_theme-warning));
  }
  .segment[data-tone='danger'] {
    background: var(--war-color-danger, var(--_theme-danger));
  }
  .segment[data-tone='primary'] {
    background: var(--_primary);
  }
  .zone {
    background: repeating-linear-gradient(
      45deg,
      var(--_text) 0 2px,
      transparent 2px 6px
    );
    opacity: 0.6;
  }
  .marker {
    inline-size: 2px;
    inset-block: -0.35rem;
    background: var(--_text);
  }
  .marker span {
    position: absolute;
    inset-block-end: 100%;
    font-size: 0.75em;
    white-space: nowrap;
  }
  .thumb {
    position: absolute;
    inset-inline-start: var(--s);
    inset-block-start: 50%;
    inline-size: var(--_thumb);
    block-size: var(--_thumb);
    margin-inline-start: calc(var(--_thumb) / -2);
    margin-block-start: calc(var(--_thumb) / -2);
    border-radius: 50%;
    border: 2px solid var(--war-range-slider-thumb-border, var(--_primary));
    background: var(--war-range-slider-thumb-color, var(--_surface));
    cursor: grab;
    display: grid;
    place-items: center;
    font-size: 0.7em;
    z-index: 2;
    transition:
      inset-inline-start 120ms,
      inset-block-end 120ms,
      transform 120ms;
  }
  .thumb:hover {
    transform: scale(1.15);
  }
  .thumb:active,
  .thumb[data-dragging] {
    cursor: grabbing;
    transform: scale(1.25);
    transition: none;
  }
  .thumb:focus-visible {
    outline: var(--war-range-slider-focus-width, 3px) solid
      var(--war-color-focus-ring, var(--_theme-focus-ring));
    outline-offset: 2px;
  }
  .base[data-shape='square'] .thumb {
    border-radius: 2px;
  }
  .base[data-shape='bar'] .thumb {
    inline-size: 0.4rem;
    margin-inline-start: -0.2rem;
    border-radius: 2px;
  }
  .base[data-shape='pill'] .thumb {
    inline-size: calc(var(--_thumb) * 1.8);
    margin-inline-start: calc(var(--_thumb) * -0.9);
    border-radius: var(--_thumb);
  }
`;
