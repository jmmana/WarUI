import { css } from 'lit';

/** The editor: groups with a coloured rail, rules that wrap in narrow places. */
export const queryBuilderStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    --_border: var(--war-query-builder-border-color, var(--war-color-border));
    --_gap: var(--war-query-builder-gap, var(--war-space-sm, 0.5rem));
  }
  .group {
    display: grid;
    gap: var(--_gap);
    min-inline-size: 0;
    padding: var(--_gap);
    border: 1px solid var(--_border);
    border-inline-start: 3px solid
      var(--war-query-builder-and-color, var(--war-color-primary));
    border-radius: var(--war-radius-md, 0.5rem);
    background: var(--war-query-builder-background, transparent);
  }
  .group[data-join='or'] {
    border-inline-start-style: double;
    border-inline-start-width: 6px;
    border-inline-start-color: var(
      --war-query-builder-or-color,
      var(--war-color-primary)
    );
  }
  .header,
  .footer,
  .rule,
  .actions,
  .value {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
    min-inline-size: 0;
  }
  .items {
    display: grid;
    gap: var(--_gap);
    margin: 0;
    padding: 0;
    padding-inline-start: var(--war-query-builder-indent, var(--_gap));
    list-style: none;
  }
  .items > li {
    min-inline-size: 0;
  }
  .rule {
    position: relative;
    padding: var(--_gap);
    border: 1px solid var(--_border);
    border-radius: var(--war-radius-md, 0.5rem);
    background: var(--war-color-surface);
  }
  .rule[data-invalid] {
    border-color: var(--war-color-danger);
  }
  [data-off] > :not(.header, .actions, .items, .footer),
  [data-off] > .items,
  [data-off] > .header > :not(.actions) {
    opacity: 0.55;
  }
  select,
  input:not([type='checkbox']),
  button {
    box-sizing: border-box;
    min-block-size: 2.25rem;
    min-inline-size: 0;
    max-inline-size: 100%;
    border: 1px solid var(--_border);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
  select,
  input:not([type='checkbox']) {
    padding-inline: 0.5rem;
  }
  .value {
    flex: 1 1 10rem;
  }
  .value:empty {
    visibility: hidden;
  }
  .value > input,
  .value > select,
  .custom {
    flex: 1 1 7rem;
    min-inline-size: 0;
  }
  .value > input,
  .value > select {
    max-inline-size: 20rem;
  }
  .checks,
  .not,
  .checks label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem var(--_gap);
  }
  .checks label,
  .not {
    min-block-size: 2rem;
    gap: 0.25rem;
  }
  input[type='checkbox'] {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    accent-color: var(--war-color-primary);
  }
  .actions {
    flex-wrap: nowrap;
    margin-inline-start: auto;
    gap: 0.25rem;
  }
  button {
    padding-inline: 0.75rem;
    cursor: pointer;
  }
  button:disabled {
    cursor: default;
    opacity: 0.45;
  }
  button.icon {
    display: inline-grid;
    place-items: center;
    inline-size: 2.25rem;
    padding: 0;
    border-color: transparent;
    background: transparent;
  }
  button.icon:hover:not(:disabled) {
    border-color: var(--_border);
  }
  button[aria-pressed='true'] {
    border-color: var(--war-color-primary);
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
  }
  .handle {
    cursor: grab;
    touch-action: none;
  }
  svg {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .issue {
    flex-basis: 100%;
    margin: 0;
    color: var(--war-color-danger);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .empty,
  .limit,
  .summary {
    margin: 0;
    color: var(--war-color-on-surface-subtle);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .summary {
    min-block-size: 1lh;
    margin-block-end: var(--_gap);
    overflow-wrap: anywhere;
  }
  [data-drop='before'] {
    box-shadow: 0 -3px 0 0 var(--war-color-primary);
  }
  [data-drop='after'] {
    box-shadow: 0 3px 0 0 var(--war-color-primary);
  }
  [data-drop='inside'] {
    outline: 2px dashed var(--war-color-primary);
  }
  [data-dragging] {
    opacity: 0.5;
  }
  @container (max-width: 34rem) {
    .rule > .field {
      flex: 1 1 7rem;
    }
    .rule > .operator {
      flex: 1 1 11rem;
    }
    .value > input,
    .value > select {
      max-inline-size: 100%;
    }
    .rule > .value {
      flex-basis: 100%;
    }
    .value:empty {
      display: none;
    }
    .items {
      padding-inline-start: 0;
    }
  }
  @media (forced-colors: active) {
    button[aria-pressed='true'],
    [data-drop] {
      outline: 2px solid Highlight;
    }
  }
`;
