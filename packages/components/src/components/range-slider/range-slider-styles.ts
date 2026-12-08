import { css } from 'lit';

export const rangeSliderStyles = css`
  :host {
    display: block;
    inline-size: var(--war-range-slider-width, 20rem);
    max-inline-size: 100%;
    --_primary: var(
      --war-range-slider-fill-color,
      var(--war-color-primary, var(--_theme-primary))
    );
    --_surface: var(--war-color-surface, var(--_theme-surface));
    --_text: var(--war-color-on-surface, var(--_theme-on-surface));
    --_border: var(--war-color-border, var(--_theme-border));
    --_track: var(
      --war-range-slider-track-color,
      var(--war-color-border-subtle, var(--_theme-border-subtle))
    );
    --_thumb: var(--war-range-slider-thumb-size, 1.125rem);
    --_rail: var(--war-range-slider-track-size, 0.375rem);
    --_radius: var(--war-range-slider-radius, var(--war-radius-md, 0.375rem));
  }
  :host([hidden]) {
    display: none;
  }
  :host([data-vertical]) {
    inline-size: var(--war-range-slider-width, 8rem);
  }
  .base {
    display: grid;
    gap: var(--war-range-slider-gap, 0.5rem);
    background: var(--_surface);
    color: var(--_text);
    font-size: calc(
      var(--war-font-size-md, 1rem) * var(--war-range-slider-font-scale, 1)
    );
    font-variant-numeric: tabular-nums;
    line-height: var(--war-range-slider-line-height, 1.4);
  }
  .base[data-density='compact'] {
    --war-range-slider-gap: 0.2rem;
  }
  .base[data-density='spacious'] {
    --war-range-slider-gap: 1rem;
  }
  .base[data-size='sm'] {
    --_thumb: 0.875rem;
    --_rail: 0.25rem;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .base[data-size='lg'] {
    --_thumb: 1.5rem;
    --_rail: 0.625rem;
    font-size: var(--war-font-size-lg, 1.25rem);
  }
  .base[data-touch='comfortable'] {
    --_thumb: 1.75rem;
  }
  .base[data-touch='large'] {
    --_thumb: 2.75rem;
  }
  .base[data-theme='high-contrast'] {
    --_rail: 0.625rem;
    border: 2px solid var(--_text);
    padding: 0.5rem;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: space-between;
    align-items: baseline;
  }
  .base[data-label='bottom'] .head {
    order: 5;
  }
  .base[data-label='start'],
  .base[data-label='inline'] {
    grid-template-columns: auto 1fr;
    align-items: center;
  }
  .base[data-label='start'] > :not(.head),
  .base[data-label='inline'] > :not(.head) {
    grid-column: 2;
  }
  .base[data-label='start'] > .head {
    grid-column: 1;
    grid-row: 1 / span 2;
  }
  .base[data-label='inline'] > .head {
    grid-column: 1;
    flex-direction: column;
  }
  .label {
    font-weight: 600;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .row > .track-box {
    flex: 1;
    min-inline-size: 0;
  }
  .icon img {
    inline-size: 1.5rem;
    block-size: 1.5rem;
  }
  .track-box {
    padding: calc(var(--_thumb) / 2 + 0.15rem) calc(var(--_thumb) / 2);
  }
  .track {
    position: relative;
    block-size: var(--_rail);
    border-radius: var(--_radius);
    background: var(--_track);
    touch-action: var(--war-range-slider-touch-action, pan-y);
    cursor: pointer;
  }
  .base[data-variant='outlined'] .track {
    background: transparent;
    border: 1px solid var(--_border);
  }
  .base[data-variant='minimal'] .track {
    block-size: 2px;
  }
  .fill,
  .segment,
  .zone,
  .marker,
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
  .bubble {
    position: absolute;
    inset-block-end: calc(100% + 0.35rem);
    inset-inline-start: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    padding: 0.1rem 0.4rem;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    color: var(--_text);
    pointer-events: none;
    visibility: hidden;
  }
  :host(:dir(rtl)) .bubble {
    transform: translateX(50%);
  }
  .thumb:hover .bubble,
  .thumb:focus .bubble,
  .thumb[data-dragging] .bubble,
  .base[data-tooltip='always'] .bubble {
    visibility: visible;
  }
  .base[data-tooltip='never'] .bubble,
  .thumb[data-dismissed] .bubble {
    visibility: hidden;
  }
  .base[data-focus-only] .thumb:hover:not(:focus) .bubble {
    visibility: hidden;
  }
  .ticks {
    position: relative;
    block-size: 1.6em;
    margin-inline: calc(var(--_thumb) / 2);
    font-size: 0.75em;
  }
  .tick {
    inline-size: 1px;
    block-size: 0.35rem;
    inset-block-end: auto;
    background: var(--_border);
  }
  .tick span {
    position: absolute;
    inset-block-start: 0.4rem;
    transform: translateX(-50%);
    white-space: nowrap;
    writing-mode: var(--war-range-slider-writing-mode, horizontal-tb);
  }
  :host(:dir(rtl)) .tick span {
    transform: translateX(50%);
  }
  .base[data-tier='compact'] .tick span,
  .base[data-tier='compact'] .ends {
    display: none;
  }
  .histogram {
    display: flex;
    align-items: flex-end;
    gap: 1px;
    block-size: 3rem;
    margin-inline: calc(var(--_thumb) / 2);
  }
  .histogram span {
    flex: 1;
    block-size: var(--h);
    background: var(--_border);
  }
  .histogram span[data-in] {
    background: var(--_primary);
  }
  .ends {
    display: flex;
    justify-content: space-between;
    font-size: 0.8em;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: center;
  }
  button,
  input {
    font: inherit;
    color: var(--_text);
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.15rem 0.5rem;
    min-block-size: 1.75rem;
  }
  button[aria-pressed='true'] {
    border-color: var(--_primary);
    border-width: 2px;
  }
  input {
    inline-size: 9ch;
    flex: 1;
    min-inline-size: 7ch;
  }
  .chip {
    border-radius: 999px;
  }
  .error {
    color: var(--war-color-danger, var(--_theme-danger));
  }
  .warning {
    color: var(--war-color-warning, var(--_theme-warning));
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .panel {
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.75rem;
    display: grid;
    gap: 0.5rem;
  }
  .static {
    display: none;
  }
  .base[data-print] .interactive {
    display: none;
  }
  .base[data-print] .static {
    display: block;
  }
  .base[data-disabled] {
    opacity: 0.55;
  }
  .base[data-disabled] .track,
  .base[data-disabled] .thumb {
    cursor: not-allowed;
  }
  .base[data-readonly] .thumb {
    border-style: dashed;
    cursor: default;
  }
  .base[data-invalid] .track {
    outline: 2px solid var(--war-color-danger, var(--_theme-danger));
  }

  /* Vertical */
  .base[data-orientation='vertical'] .track-box {
    display: flex;
    justify-content: center;
    block-size: var(--war-range-slider-height, 12rem);
  }
  .base[data-orientation='vertical'] .track {
    inline-size: var(--_rail);
    block-size: 100%;
    touch-action: var(--war-range-slider-touch-action, pan-x);
  }
  .base[data-orientation='vertical'] :is(.fill, .segment, .zone, .marker) {
    inset-block: auto;
    inset-inline: 0;
    inset-block-end: var(--s);
    inline-size: auto;
    block-size: var(--w, 0);
  }
  .base[data-orientation='vertical'] .marker {
    inset-inline: -0.35rem;
    block-size: 2px;
  }
  .base[data-orientation='vertical'] .thumb {
    inset-inline-start: 50%;
    inset-block-start: auto;
    inset-block-end: var(--s);
    margin-block: 0 calc(var(--_thumb) / -2);
  }
  .base[data-orientation='vertical'] .bubble {
    inset-block-end: 0;
    inset-inline-start: calc(100% + 0.5rem);
    transform: none;
  }

  .base[data-motion='reduce'] * {
    transition: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .base:not([data-motion='full']) * {
      transition: none !important;
    }
  }
  .base[data-forced='active'] .track {
    border: 1px solid CanvasText;
    background: Canvas;
  }
  .base[data-forced='active'] :is(.fill, .segment) {
    background: Highlight;
  }
  .base[data-forced='active'] .thumb {
    border-color: CanvasText;
    background: ButtonFace;
  }
  @media (forced-colors: active) {
    .track {
      border: 1px solid CanvasText;
    }
    .fill,
    .segment {
      background: Highlight;
    }
    .thumb {
      border-color: CanvasText;
      background: ButtonFace;
    }
  }
  @media print {
    .base .interactive {
      display: none;
    }
    .base .static {
      display: block;
    }
  }
`;
