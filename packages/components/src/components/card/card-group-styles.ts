import { css } from 'lit';

/** Card group host, grid, virtual list and drop-target styles. */
export const CARD_GROUP_STYLES = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none !important;
  }
  .base {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-card-group-gap, var(--_gap));
  }
  .base[data-columns] {
    display: grid;
    grid-template-columns: repeat(var(--_columns), minmax(0, 1fr));
    flex-wrap: nowrap;
  }
  .base[data-orientation='vertical'] {
    flex-direction: column;
    flex-wrap: nowrap;
  }
  .base[data-columns][data-orientation] {
    display: grid;
  }
  :host([data-drop-target='valid']) {
    outline: 2px dashed
      var(--war-card-group-drop-color, var(--war-color-primary));
    outline-offset: 2px;
  }
  :host([data-drop-target='invalid']) {
    outline: 2px dashed var(--war-color-danger);
    outline-offset: 2px;
    cursor: not-allowed;
  }
  ::slotted([data-war-dimmed]) {
    opacity: 0.4;
  }
  :host([unstyled]) .base {
    gap: var(--war-card-group-gap, 0);
  }
  :host([unstyled]) [part~='empty'] {
    padding: 0;
  }
  [part~='empty'] {
    flex: 1 1 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--war-space-sm);
    padding: var(--war-space-lg);
    text-align: center;
  }
  [hidden] {
    display: none !important;
  }
  [part~='viewport'] {
    overflow: auto;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
