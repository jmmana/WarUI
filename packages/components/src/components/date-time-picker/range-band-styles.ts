import { css } from 'lit';

/** The band of a picked range and of its preview, and the square side of its two ends. */
export const rangeBandStyles = css`
  .cell[data-range='middle'],
  .cell[data-preview] {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 14%,
      transparent
    );
    border-radius: 0;
  }

  .cell[data-preview] {
    background: color-mix(in srgb, var(--war-color-on-surface) 8%, transparent);
  }

  .cell[data-range='start']:not([data-cap]),
  .cell[data-range='end'][data-cap='backward'] {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  .cell[data-range='end']:not([data-cap]),
  .cell[data-range='start'][data-cap='backward'] {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  @media (forced-colors: active) {
    .cell[data-range],
    .cell[data-preview] {
      outline: 1px solid var(--war-color-primary);
    }
  }
`;
