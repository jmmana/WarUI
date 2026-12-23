import { css } from 'lit';

export const geoMapStyles = css`
  :host {
    --_low: color-mix(
      in oklab,
      var(--war-color-primary) 26%,
      var(--war-color-surface)
    );
    --_high: color-mix(
      in oklab,
      var(--war-color-primary) 82%,
      var(--war-color-on-surface)
    );
    --_no-data: color-mix(
      in oklab,
      var(--war-color-on-surface) 9%,
      var(--war-color-surface)
    );
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    margin-block-end: 0.35rem;
  }
  .toolbar .title {
    flex: 1;
    min-inline-size: 8rem;
  }
  .toolbar button {
    min-inline-size: 2rem;
    min-block-size: 2rem;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .map {
    position: relative;
    direction: ltr;
  }
  .map svg {
    inline-size: 100%;
    block-size: auto;
    overflow: hidden;
    background: var(--war-geo-water, transparent);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    touch-action: pan-y;
    cursor: default;
  }
  .map svg.zoomed {
    touch-action: none;
    cursor: grab;
  }
  .region {
    stroke: var(--war-geo-stroke, var(--war-color-surface));
    stroke-width: var(--war-geo-stroke-width, 1px);
    stroke-linejoin: round;
    outline: none;
    cursor: pointer;
  }
  .tiled .region {
    fill-opacity: var(--war-geo-region-opacity, 0.72);
  }
  .region:hover {
    filter: brightness(1.12);
  }
  /* A dashed border, so that no data does not depend on colour alone. */
  .region.missing:not(.selected, :focus-visible) {
    stroke: var(--war-color-border);
    stroke-dasharray: 4 3;
  }
  .region.off {
    fill-opacity: 0.2;
  }
  .region.selected {
    stroke: var(--war-geo-selected, var(--war-color-on-surface));
    stroke-width: 2.5px;
  }
  .region:focus-visible,
  .marker:focus-visible circle {
    stroke: var(--war-focus-ring-color, var(--war-color-focus-ring));
    stroke-width: 3.5px;
  }
  .attribution {
    position: absolute;
    inset-block-end: 2px;
    inset-inline-end: 4px;
    padding: 0 0.3rem;
    font-size: 0.7rem;
    background: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
    border-radius: 2px;
  }
  .scale {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 0.25rem 0.6rem;
    margin-block-start: 0.35rem;
    font-size: 0.85em;
  }
  .gradient {
    inline-size: min(12rem, 40vw);
    block-size: 0.7rem;
    border-radius: 2px;
    background: linear-gradient(
      to right,
      var(--war-geo-low, var(--_low)),
      var(--war-geo-high, var(--_high))
    );
  }
  .scale:dir(rtl) .gradient {
    scale: -1 1;
  }
  .no-data {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
  .pending {
    visibility: hidden;
  }
  .state {
    min-block-size: 12rem;
  }
  .keys,
  .tour {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 1rem;
    font-size: 0.8125rem;
  }
  .keys dl,
  .keys dd {
    margin: 0;
  }
  .keys dl,
  .keys dl div {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.75rem;
  }
  .help {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
