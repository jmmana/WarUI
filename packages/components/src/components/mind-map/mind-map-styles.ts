import { css } from 'lit';

export const mindMapStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
  }
  :host([hidden]) {
    display: none;
  }
  .frame {
    display: flex;
    flex-direction: column;
    block-size: var(--war-mind-map-height, 30rem);
    border: var(--war-border-width, 1px) solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-lg);
    background: var(--war-color-surface);
    overflow: hidden;
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs);
    border-block-end: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle);
  }
  .note span {
    white-space: pre-wrap;
  }
  @media (max-width: 30rem) {
    .toolbar {
      gap: 2px;
    }
    .toolbar button {
      min-inline-size: 1.75rem;
      padding: 0;
    }
  }
  .spacer {
    flex: 1;
  }
  .toolbar button,
  .failure button {
    display: inline-grid;
    place-items: center;
    min-inline-size: 2rem;
    min-block-size: 2rem;
    padding: 0 var(--war-space-xs);
    border: var(--war-border-width, 1px) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .toolbar button:hover:not(:disabled) {
    background: var(--war-color-surface-variant);
  }
  .toolbar button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .toolbar svg {
    inline-size: 1.125rem;
    block-size: 1.125rem;
    fill: none;
    stroke: currentcolor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .stage {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
    container-type: inline-size;
  }
  .viewport {
    -webkit-touch-callout: none;
    position: relative;
    flex: 1;
    min-block-size: 0;
    overflow: hidden;
    direction: ltr;
    touch-action: none;
    cursor: grab;
    user-select: none;
  }
  .viewport.panning {
    cursor: grabbing;
  }
  .world {
    position: absolute;
    inset-block-start: 0;
    left: 0;
    transform-origin: 0 0;
    visibility: hidden;
  }
  .world.placed {
    visibility: visible;
  }
  .branches {
    position: absolute;
    top: 0;
    left: 0;
    overflow: visible;
    pointer-events: none;
  }
  .branches path {
    fill: none;
    stroke-width: var(--war-mind-map-branch-width, 2px);
    stroke-linecap: round;
  }
  .branches path[data-depth='1'] {
    stroke-width: calc(var(--war-mind-map-branch-width, 2px) * 1.75);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li,
  li:focus-visible {
    outline: none;
  }
  .topic {
    position: absolute;
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
    inline-size: max-content;
    max-inline-size: 16rem;
    min-block-size: 2rem;
    padding: var(--war-space-xs) var(--war-space-sm);
    border: 2px solid var(--branch, var(--war-color-border));
    border-radius: var(--war-mind-map-topic-radius, var(--war-radius-md));
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    line-height: var(--war-line-height-normal);
    cursor: pointer;
  }
  .topic.central {
    max-inline-size: 20rem;
    text-align: center;
    padding: var(--war-space-sm) var(--war-space-md);
    border-radius: var(--war-radius-full);
    background: var(--war-color-primary);
    border-color: var(--branch, var(--war-color-primary));
    color: var(--war-color-on-primary);
    font-size: var(--war-font-size-lg);
    font-weight: var(--war-font-weight-semibold);
  }
  .topic.selected {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--branch) 40%, transparent);
  }
  li:focus-visible > .topic {
    outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
      var(--war-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: 3px;
  }
  .label {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
    min-inline-size: 0;
  }
  .text {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
    min-inline-size: 0;
  }
  .mark {
    flex: none;
    color: inherit;
    text-decoration: none;
    opacity: 0.8;
  }
  a.mark {
    padding: 0 0.25rem;
    cursor: pointer;
  }
  .toggle {
    position: absolute;
    z-index: 1;
    display: grid;
    place-items: center;
    min-inline-size: 1.25rem;
    block-size: 1.25rem;
    padding: 0 0.25rem;
    border: 2px solid var(--branch);
    border-radius: var(--war-radius-full);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font-size: var(--war-font-size-xs);
    font-weight: var(--war-font-weight-semibold);
    line-height: 1;
    opacity: 0;
  }
  .toggle.folded,
  .topic:hover > .toggle,
  .topic.selected > .toggle {
    opacity: 1;
  }
  @media (hover: none) {
    .toggle {
      opacity: 1;
    }
  }
  [data-side='right'] > .toggle,
  [data-side='root'] > .toggle {
    left: calc(100% + 2px);
    top: calc(50% - 0.625rem);
  }
  [data-side='left'] > .toggle {
    right: calc(100% + 2px);
    top: calc(50% - 0.625rem);
  }
  [data-side='down'] > .toggle {
    top: calc(100% + 2px);
    left: calc(50% - 0.625rem);
  }
  .note {
    max-block-size: 6rem;
    margin: 0;
    padding: var(--war-space-xs) var(--war-space-sm);
    overflow: auto;
    border-block-start: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle);
    font-size: var(--war-font-size-sm);
  }
  /* Written over the map, so showing it never moves the map. */
  .hint {
    position: absolute;
    inset-block-end: 0;
    inset-inline: 0;
    margin: 0;
    padding: var(--war-space-xs) var(--war-space-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface-muted);
    font-size: var(--war-font-size-xs);
    pointer-events: none;
  }
  .frame:not(:has(:focus-visible)) .hint {
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .failure {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-sm);
    padding: var(--war-space-sm);
    color: var(--war-color-danger);
  }
  :host([disabled]) .frame {
    opacity: 0.6;
  }
`;
