import { css } from 'lit';

export const extraStyles = css`
  .cell[data-compare] {
    background: var(
      --war-drp-range-comparison-color,
      color-mix(in srgb, currentcolor 22%, transparent)
    );
    border-radius: 0;
  }

  .cell[data-extra] {
    background: var(
      --war-drp-range-extra-color,
      color-mix(in srgb, currentcolor 18%, transparent)
    );
  }

  .cell[data-overlap] {
    background: var(
      --war-drp-range-overlap-color,
      color-mix(in srgb, currentcolor 36%, transparent)
    );
    outline: 1px dashed currentcolor;
  }

  .cell[data-pattern][data-compare] {
    background-image: repeating-linear-gradient(
      45deg,
      currentcolor 0 1px,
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
    background: color-mix(in srgb, currentcolor 14%, transparent);
    border-radius: 0;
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
    border: 1px solid currentcolor;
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
    border: 1px solid currentcolor;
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
      outline: 1px solid Highlight;
    }
  }
`;
