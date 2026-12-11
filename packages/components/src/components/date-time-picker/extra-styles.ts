import { css } from 'lit';

export const extraStyles = css`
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

  :host([data-bidi-isolation]) input[part='input'] {
    unicode-bidi: isolate;
  }

  :host([high-contrast]) .cell[data-selected] {
    outline: 2px solid currentcolor;
    font-weight: 700;
    text-decoration: underline;
  }

  :host([high-contrast]) .cell[data-today] {
    border: 2px dashed currentcolor;
  }

  :host([high-contrast]) .cell[aria-disabled='true'] {
    text-decoration: line-through;
    opacity: 0.6;
  }

  .cell[data-label]::after {
    content: attr(data-label);
    display: block;
    font-size: 0.7em;
    opacity: 0.8;
  }

  .cell[data-holiday] {
    text-decoration: underline wavy;
  }

  .cell[data-heat] {
    background: color-mix(
      in srgb,
      var(--war-color-primary) calc(var(--_heat, 1) * 18%),
      transparent
    );
  }

  .cell[data-heat='1'] {
    --_heat: 1;
  }
  .cell[data-heat='2'] {
    --_heat: 2;
  }
  .cell[data-heat='3'] {
    --_heat: 3;
  }
  .cell[data-heat='4'] {
    --_heat: 4;
  }
  .cell[data-heat='5'] {
    --_heat: 5;
  }

  [part='status'][data-status='error'] {
    color: var(--war-color-danger, currentcolor);
  }
  [part='status'][data-status='warning'] {
    color: var(--war-color-warning, currentcolor);
  }
  [part='status'][data-status='success'] {
    color: var(--war-color-success, currentcolor);
  }

  @media (prefers-reduced-motion: no-preference) {
    [role='grid'][data-slide] {
      animation: dtp-grid-in 180ms ease-out;
    }
    [role='grid'][data-slide='backward'] {
      animation-name: dtp-grid-in-back;
    }
  }

  @keyframes dtp-grid-in {
    from {
      opacity: 0;
      translate: 12px 0;
    }
  }

  @keyframes dtp-grid-in-back {
    from {
      opacity: 0;
      translate: -12px 0;
    }
  }

  .cell[data-comparison] {
    background: var(
      --war-comparison-bg,
      color-mix(in srgb, var(--war-color-primary) 18%, transparent)
    );
    text-decoration: underline dotted;
  }

  .cell[data-comparison][data-range] {
    outline: 1px dashed currentcolor;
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
