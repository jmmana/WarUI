import { css } from 'lit';

/** Buttons, inputs, the toolbar, the drop indicator and the drag ghost. */
export const controlStyles = css`
  .war-kanban-icon {
    flex: none;
    min-inline-size: 1.75rem;
    min-block-size: 1.75rem;
    padding: 0;
    border: 0;
    border-radius: 0.375rem;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.875rem;
    cursor: pointer;
  }
  .war-kanban-icon:hover,
  .war-kanban-add:hover,
  .war-kanban-button:hover,
  .war-kanban-chip:hover {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 10%,
      transparent
    );
  }
  .war-kanban-column-header:has(.war-kanban-handle) {
    cursor: grab;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
  .war-kanban-handle {
    cursor: grab;
    touch-action: none;
    letter-spacing: -0.2em;
  }
  .war-kanban-column[data-dragged] {
    opacity: 0.45;
  }
  .war-kanban-column[data-drop-edge='start'] {
    box-shadow: -0.375rem 0 0 var(--war-color-primary);
  }
  .war-kanban-column[data-drop-edge='end'] {
    box-shadow: 0.375rem 0 0 var(--war-color-primary);
  }
  :host(:dir(rtl)) .war-kanban-column[data-drop-edge='start'] {
    box-shadow: 0.375rem 0 0 var(--war-color-primary);
  }
  :host(:dir(rtl)) .war-kanban-column[data-drop-edge='end'] {
    box-shadow: -0.375rem 0 0 var(--war-color-primary);
  }
  .war-kanban-add,
  .war-kanban-button,
  .war-kanban-chip,
  .war-kanban-input {
    min-block-size: 2.25rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.5rem;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    font-size: 0.875rem;
  }
  .war-kanban-add,
  .war-kanban-button,
  .war-kanban-chip {
    padding: 0 0.75rem;
    cursor: pointer;
  }
  .war-kanban-add {
    flex: none;
    margin: 0 0.5rem 0.5rem;
    border-style: dashed;
    background: transparent;
  }
  div.war-kanban-add {
    display: grid;
    border: 0;
  }
  .war-kanban-add-column {
    flex: 0 0 auto;
    align-self: flex-start;
    margin: 0;
    white-space: nowrap;
  }
  .war-kanban-input {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0 0.5rem;
  }
  .war-kanban-toolbar {
    gap: 0.5rem;
    padding: 4px 4px 0.5rem;
  }
  .war-kanban-toolbar > .war-kanban-input {
    inline-size: auto;
    flex: 0 1 16rem;
  }
  .war-kanban-chip[aria-pressed='true'] {
    border-color: var(--war-color-primary);
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .war-kanban-none {
    padding: 0.5rem;
    text-align: center;
    font-size: 0.8125rem;
    opacity: 0.75;
  }
  .war-kanban-drop {
    flex: none;
    block-size: 4px;
    margin-block: -0.125rem;
    border-radius: 2px;
    background: var(--war-color-primary);
  }
  .war-kanban-ghost {
    position: fixed;
    inset: 0 auto auto 0;
    z-index: 1000;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    overflow: visible;
    pointer-events: none;
    rotate: 2deg;
  }
  .war-kanban-ghost > * {
    box-shadow: 0 8px 24px
      color-mix(in srgb, var(--war-color-on-surface) 28%, transparent);
    list-style: none;
  }
  .war-kanban-ghost > b {
    position: absolute;
    inset-block-start: -0.5rem;
    inset-inline-end: -0.5rem;
    box-shadow: none;
    padding: 0 0.5rem;
    border-radius: 999px;
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
`;
