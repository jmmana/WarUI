import { css } from 'lit';

/** Calendar and time panel styles, adopted when the `panel` feature loads. */
export const dateTimePickerPanelStyles = css`
      .panel {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      .panel[data-layout='side-by-side'] .body {
        display: flex;
        gap: var(--war-space-sm);
      }
      .panel[data-align][data-layout='side-by-side'] .time {
        align-self: stretch;
      }
      /* The columns take the height of the calendar beside them and add none of their own. */
      .panel[data-align][data-layout='side-by-side'] .column {
        block-size: 0;
        min-block-size: 100%;
        max-block-size: none;
      }
      .panel[data-layout='stacked'] .body {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      .panel[data-variant='mobile'] .cell,
      .panel[data-variant='mobile'] button {
        min-block-size: 2.75rem;
        min-inline-size: 2.75rem;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-dp-header-gap, var(--war-space-xs));
      }
      .header [aria-disabled='true'] {
        opacity: 0.4;
        cursor: default;
      }
      .dropdowns {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      .dropdowns select {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
      }
      .title,
      .month-title {
        unicode-bidi: isolate;
      }
      .title {
        font-weight: var(--war-font-weight-semibold);
      }
      .row {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: 1fr;
        text-align: center;
      }
      .cells {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: var(--war-space-xs);
      }
      .cells[data-columns='3'] {
        grid-template-columns: repeat(3, 1fr);
      }
      .cells[data-columns='5'] {
        grid-template-columns: repeat(5, 1fr);
      }
      .cell small {
        display: block;
      }
      .cells[data-columns] .cell {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-inline-size: 0;
      }
      .cell-row {
        display: contents;
      }
      .cell {
        border: var(--war-border-width) solid transparent;
        border-radius: var(--war-radius-md);
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs);
        padding-inline-start: var(--war-dp-cell-padding-inline-start, var(--war-space-xs));
        cursor: pointer;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .cell[data-outside] {
        opacity: var(--war-drp-outside-month-opacity, 0.7);
      }
      /* A faded selection would fall under 4.5:1. */
      .cell[data-outside][data-selected]:not([data-range='middle']) {
        opacity: var(--war-drp-outside-month-opacity, 1);
      }
      .cell[data-today] {
        border-color: var(--war-color-border);
      }
      .column [data-selected] {
        background: var(--war-time-selected-bg, var(--war-color-primary));
        color: var(--war-color-on-primary);
      }
      .cell[data-selected],
      .modes [aria-pressed='true'],
      .tabs [aria-selected='true'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      .cell:disabled,
      .cell[aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
        text-decoration: var(--war-drp-disabled-decoration, line-through);
      }
      .row[data-hidden-header] {
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        position: absolute;
      }
      .cell[data-today] {
        font-weight: var(--war-font-weight-semibold);
      }
      .cell.placeholder {
        pointer-events: none;
      }
      button.week-number {
        border: 0;
        background: transparent;
        font: inherit;
        cursor: pointer;
      }
      @media (hover: hover) {
        .cell:hover:not(:disabled):not([data-selected]) {
          background: var(
            --war-color-surface-hover,
            color-mix(in srgb, currentColor 10%, transparent)
          );
        }
      }
      .cell:focus-visible {
        outline: 2px solid var(--war-color-focus-ring, currentColor);
        outline-offset: 1px;
      }
      .week-slot {
        display: grid;
      }
      @media (forced-colors: active) {
        .cell[data-selected],
        .column [data-selected] {
          forced-color-adjust: none;
          background: Highlight;
          color: HighlightText;
        }
        .cell:disabled,
        .cell[aria-disabled='true'] {
          color: GrayText;
        }
        .cell[data-today] {
          outline: 2px solid var(--war-color-on-surface);
        }
        .cell[data-range]:not(:focus-visible),
        .cell[data-preview]:not(:focus-visible) {
          outline: 1px solid CanvasText;
          outline-offset: -1px;
        }
      }
      .week-number {
        color: var(--war-color-on-disabled);
        font-size: var(--war-font-size-sm);
      }
      .time {
        display: flex;
        gap: var(--war-space-xs);
      }
      .column {
        display: flex;
        flex-direction: column;
        max-block-size: 14rem;
        overflow-y: auto;
      }
      .column button {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs);
        cursor: pointer;
      }
      .modes,
      .tabs,
      .footer {
        display: flex;
        gap: var(--war-space-xs);
      }
      .footer {
        justify-content: flex-end;
      }
  .column [data-highlight] {
    outline: 2px solid var(--war-color-primary);
    outline-offset: -2px;
  }
  .column {
    inline-size: var(--war-time-column-width, auto);
  }
  .column button {
    flex: none;
  }
  [part='time'] .column button {
    min-block-size: var(--war-time-cell-height, var(--war-dtp-target, auto));
  }
  :host([mobile-mode='sheet']) .column button,
  :host([mobile-mode='auto'][data-layout='sheet']) .column button {
    min-block-size: var(--war-time-cell-height, 2.75rem);
  }
  :host([density='spacious']) .column button {
    min-block-size: var(--war-time-cell-height, 2.75rem);
  }
  .column[data-snap] {
    scroll-snap-type: y mandatory;
  }
  .column[data-snap] button {
    scroll-snap-align: center;
  }
  .column[data-snap]:not([data-loop]) {
    padding-block: calc(7rem - var(--war-time-cell-height, 1.5rem) / 2);
  }
  .column button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .months {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-spacing-md, 1rem);
  }
  .months[data-orientation='horizontal'] {
    flex-wrap: nowrap;
    overflow-x: auto;
  }
  .months[data-scroll] {
    flex-wrap: nowrap;
    flex-direction: column;
    overflow-y: auto;
    max-height: var(--war-scroll-height, 24rem);
    gap: 0;
  }
  .months[data-scroll] .month {
    min-height: var(--war-month-height, 18rem);
    box-sizing: border-box;
  }
  .months[data-sticky] .month-title {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--war-surface, inherit);
  }
  .months[data-orientation='vertical'] {
    flex-direction: column;
  }
  .month-title {
    text-align: center;
    font-weight: 600;
  }
  .ends {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-spacing-sm, 0.5rem);
  }
  .ends [aria-pressed='true'] {
    outline: 2px solid currentColor;
  }
`;
