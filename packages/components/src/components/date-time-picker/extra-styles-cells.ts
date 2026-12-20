import { css } from 'lit';

/** Styles for the extra cell group of the picker. */
export const extraCellStyles = css`
  .cell {
    position: relative;
  }

  [part='day-dots'] {
    display: flex;
    gap: 2px;
    justify-content: center;
  }

  [part='day-dot'] {
    width: var(--war-drp-dot-size, 4px);
    height: var(--war-drp-dot-size, 4px);
    border-radius: 50%;
    background: var(--war-drp-dot-color, var(--war-color-on-surface));
  }

  [part='day-badge'] {
    font-size: 0.6em;
    padding: 0 2px;
    border-radius: 999px;
    background: var(
      --war-drp-badge-bg,
      color-mix(in srgb, var(--war-color-on-surface) 20%, transparent)
    );
    color: var(--war-drp-badge-color, inherit);
  }

  [part='day-price'] {
    display: block;
    font-size: 0.6em;
    color: var(--war-drp-price-color, inherit);
  }

  .cell[data-annotation='corner'] [part='day-badge'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
  }

  .cell[data-holiday][data-holiday-display='background'] {
    background: var(
      --war-drp-holiday-bg,
      color-mix(in srgb, var(--war-color-on-surface) 12%, transparent)
    );
  }

  .cell[data-holiday][data-holiday-display='dot']::after {
    content: '';
    position: absolute;
    inset-block-end: 2px;
    inset-inline-start: 50%;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--war-drp-holiday-color, var(--war-color-on-surface));
  }

  .cell[data-heat='0'] {
    background: var(
      --war-drp-heat-0,
      color-mix(in srgb, var(--war-color-on-surface) 4%, transparent)
    );
  }
  .cell[data-heat='1'] {
    background: var(
      --war-drp-heat-1,
      color-mix(in srgb, var(--war-color-on-surface) 10%, transparent)
    );
  }
  .cell[data-heat='2'] {
    background: var(
      --war-drp-heat-2,
      color-mix(in srgb, var(--war-color-on-surface) 18%, transparent)
    );
  }
  .cell[data-heat='3'] {
    background: var(
      --war-drp-heat-3,
      color-mix(in srgb, var(--war-color-on-surface) 28%, transparent)
    );
  }
  .cell[data-heat='4'] {
    background: var(
      --war-drp-heat-4,
      color-mix(in srgb, var(--war-color-on-surface) 40%, transparent)
    );
  }
  .cell[data-heat='5'] {
    background: var(
      --war-drp-heat-5,
      color-mix(in srgb, var(--war-color-on-surface) 52%, transparent)
    );
  }
  .cell[data-heat='6'] {
    background: var(
      --war-drp-heat-6,
      color-mix(in srgb, var(--war-color-on-surface) 64%, transparent)
    );
  }
  .cell[data-heat='7'] {
    background: var(
      --war-drp-heat-7,
      color-mix(in srgb, var(--war-color-on-surface) 76%, transparent)
    );
  }

  [part='legend'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0.25rem 0.5rem;
    list-style: none;
  }

  [part='legend-swatch'] {
    display: inline-block;
    width: 0.75em;
    height: 0.75em;
    border: 1px solid var(--war-color-on-surface);
  }

  [part='day-tooltip'] {
    position: absolute;
    inset-block-end: 100%;
    inset-inline-start: 50%;
    z-index: 2;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--war-color-on-surface);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    .cell[data-holiday]::after,
    [part='day-dot'] {
      background: var(--war-color-on-surface);
    }

    .cell[data-heat] {
      border: 1px solid var(--war-color-on-surface);
    }
  }

  .cell[data-compare] {
    background: var(
      --war-drp-range-comparison-color,
      color-mix(in srgb, var(--war-color-on-surface) 22%, transparent)
    );
    border-radius: 0;
  }

  .cell[data-extra] {
    background: var(
      --war-drp-range-extra-color,
      color-mix(in srgb, var(--war-color-on-surface) 18%, transparent)
    );
  }

  .cell[data-overlap] {
    background: var(
      --war-drp-range-overlap-color,
      color-mix(in srgb, var(--war-color-on-surface) 36%, transparent)
    );
    outline: 1px dashed var(--war-color-on-surface);
  }

  .cell[data-pattern][data-compare] {
    background-image: repeating-linear-gradient(
      45deg,
      var(--war-color-on-surface) 0 1px,
      transparent 1px 5px
    );
  }
`;
