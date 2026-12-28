import { css } from 'lit';

/** Styles for the theme contrast group of the picker. */
export const themeContrastStyles = css`
  :host([touch-target-mode='auto']) .cell {
    min-inline-size: 2.75rem;
    min-block-size: 2.75rem;
  }
  :host([contrast='high']) .cell[data-range='middle'],
  :host([contrast='high']) .cell[data-preview] {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 32%,
      transparent
    );
  }
  :host([contrast='high']) .cell[data-selected],
  :host([contrast='high']) .cell[data-today] {
    outline: 2px solid var(--war-color-on-surface);
  }
  @media (prefers-contrast: more) {
    :host([contrast='auto']) .cell[data-range='middle'],
    :host([contrast='auto']) .cell[data-preview] {
      background: color-mix(
        in srgb,
        var(--war-color-on-surface) 32%,
        transparent
      );
    }
    :host([contrast='auto']) .cell[data-selected],
    :host([contrast='auto']) .cell[data-today] {
      outline: 2px solid var(--war-color-on-surface);
    }
  }
  [part='input'] {
    unicode-bidi: isolate;
  }
  [data-mirror='always'] {
    transform: scaleX(-1);
  }
  [data-mirror='never'] {
    direction: ltr;
    unicode-bidi: isolate;
  }
  .cell[data-weekend] {
    color: var(--war-drp-weekend-fg, inherit);
  }
  .cell[aria-disabled='true'] {
    color: var(--war-drp-disabled-fg, inherit);
    text-decoration: var(--war-drp-disabled-decoration, line-through);
  }
  .cell[data-outside-month] {
    opacity: var(--war-drp-outside-month-opacity, 0.7);
  }
  .cell[data-selected] {
    font-weight: var(--war-dtp-selected-weight, 700);
  }
  .cell[data-range='middle'] {
    text-decoration: var(--war-drp-range-decoration, underline dotted);
  }
  .cell[data-today] {
    box-shadow: var(
      --war-drp-today-indicator,
      inset 0 0 0 1px var(--war-color-on-surface)
    );
  }
`;
