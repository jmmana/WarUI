import { css } from 'lit';

export const rangeSliderLayoutStyles = css`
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
`;
