import { css } from 'lit';

export const extraStyles = css`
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

  [part='compare'],
  [part='combined-actions'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    padding: 0.25rem 0.5rem;
  }

  [part='range-list'] {
    margin: 0;
    padding: 0 0.5rem;
    list-style: none;
  }

  [part='range-time'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    align-items: center;
    padding: 0.5rem;
  }

  [part='time-dial'] {
    display: grid;
    grid-template-columns: repeat(6, 2rem);
    gap: 0.125rem;
  }

  :host([range-time-only]) [role='grid'],
  :host([range-time-only]) .header {
    display: none;
  }

  @media (max-width: 480px) {
    [part='range-time'] {
      flex-direction: column;
      align-items: stretch;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .calendar[data-nav='slide'][data-slide^='next'] [role='grid'] {
      animation: war-slide-next-a 180ms ease-out;
    }
    .calendar[data-nav='slide'][data-slide^='previous'] [role='grid'] {
      animation: war-slide-prev-a 180ms ease-out;
    }
    .calendar[data-nav='fade'][data-slide] [role='grid'] {
      animation: war-slide-fade-a 180ms ease-out;
    }
    .calendar[data-nav][data-slide$='-1'] [role='grid'] {
      animation-name: war-slide-b;
    }
  }

  @keyframes war-slide-next-a {
    from {
      opacity: 0.4;
      transform: translateX(12%);
    }
  }

  @keyframes war-slide-prev-a {
    from {
      opacity: 0.4;
      transform: translateX(-12%);
    }
  }

  @keyframes war-slide-fade-a {
    from {
      opacity: 0.2;
    }
  }

  @keyframes war-slide-b {
    from {
      opacity: 0.4;
    }
  }

  .cell[aria-disabled='true'] {
    opacity: 0.45;
    text-decoration: line-through;
    cursor: not-allowed;
  }

  .cell[data-range='middle'],
  .cell[data-preview] {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 14%,
      transparent
    );
    border-radius: 0;
  }

  :host([data-bidi-isolation]) input[part='input'] {
    unicode-bidi: isolate;
  }

  :host([high-contrast]) .cell[data-selected] {
    outline: 2px solid var(--war-color-on-surface);
    font-weight: 700;
    text-decoration: underline;
  }

  :host([high-contrast]) .cell[data-today] {
    border: 2px dashed var(--war-color-on-surface);
  }

  :host([high-contrast]) .cell[aria-disabled='true'] {
    text-decoration: line-through;
    opacity: 0.6;
  }

  .cell[data-comparison] {
    background: var(
      --war-comparison-bg,
      color-mix(in srgb, var(--war-color-primary) 18%, transparent)
    );
    text-decoration: underline dotted;
  }

  .cell[data-comparison][data-range] {
    outline: 1px dashed var(--war-color-on-surface);
  }

  .cell[data-range='start'] {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  .cell[data-range='end'] {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-block-start: 0.5rem;
  }

  .actions button,
  [part='retry'] {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--war-color-on-surface);
    border-radius: 0.25rem;
    padding: 0.25rem 0.75rem;
    min-block-size: 2rem;
  }

  .actions details {
    flex-basis: 100%;
  }

  [part='chips'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin: 0.25rem 0 0;
    padding: 0;
    list-style: none;
  }

  [part='chip'],
  [part='chips-more'] {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    border: 1px solid var(--war-color-on-surface);
    border-radius: 999px;
    padding: 0.125rem 0.5rem;
    font-size: 0.875em;
  }

  [part='chip-remove'] {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    cursor: pointer;
    min-inline-size: 1.25rem;
  }

  .slots [part='slot-duration'] {
    opacity: 0.7;
  }

  @media (forced-colors: active) {
    .cell[data-range],
    .cell[data-preview] {
      outline: 1px solid var(--war-color-primary);
    }
  }
`;
