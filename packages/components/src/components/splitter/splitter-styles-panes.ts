import { css } from 'lit';

/** Host, root, panes, floating headers, body, and divider base styles for WarSplitter. */
export const splitterPanesStyles = css`
  :host {
    display: block;
    position: relative;
    block-size: var(--war-splitter-height, 20rem);
    --_divider: var(--war-splitter-divider-size, 6px);
    --_hit: var(--war-splitter-hit-area, 14px);
    --_line: var(--war-splitter-divider-color, var(--_border));
    --_active: var(--war-splitter-active-color, var(--_accent));
  }
  :host([hidden]) {
    display: none;
  }
  .kit,
  .root {
    block-size: 100%;
    min-block-size: 0;
  }
  .root {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .panes {
    position: relative;
    display: flex;
    flex: 1 1 auto;
    min-block-size: 0;
    min-inline-size: 0;
    border: 1px solid var(--_border);
    border-radius: var(--war-splitter-radius, var(--_radius));
    overflow: hidden;
    background: var(--war-splitter-background, var(--_surface));
  }
  .panes[data-orientation='vertical'] {
    flex-direction: column;
  }
  .pane {
    display: flex;
    flex-direction: column;
    flex: 0 0 auto;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
  }
  .pane[data-hidden] {
    display: none;
  }
  .pane[data-collapsed] > .body {
    visibility: hidden;
  }
  .pane[data-zone] {
    outline: 2px dashed var(--_accent);
    outline-offset: -2px;
  }
  .pane[data-zone='start'] {
    box-shadow: inset 0.5rem 0 0 var(--_accent);
  }
  .pane[data-zone='end'] {
    box-shadow: inset -0.5rem 0 0 var(--_accent);
  }
  .head [role='tablist'] {
    display: flex;
    flex: 1;
    gap: 0.125rem;
  }
  .head [role='tab'][aria-selected='true'] {
    font-weight: 600;
    border-block-end: 2px solid var(--_accent);
  }
  .float {
    position: absolute;
    z-index: 3;
    inline-size: min(20rem, 80%);
    max-block-size: 80%;
    display: flex;
    flex-direction: column;
    background: var(--_surface);
    border: 1px solid var(--_border);
    box-shadow: 0 0.5rem 1.5rem var(--_border);
  }
  .float .head {
    cursor: move;
    touch-action: none;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.125rem 0.5rem;
    border-block-end: 1px solid var(--_border);
    border-block-start: 3px solid var(--_pane-colour, transparent);
    white-space: nowrap;
  }
  .head strong {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .head[draggable='true'] {
    cursor: move;
  }
  .head button {
    min-block-size: var(--_target);
    min-inline-size: var(--_target);
    padding: 0 0.25rem;
  }
  .body {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    padding: var(--war-splitter-pane-padding, var(--_gap));
    overscroll-behavior: contain;
  }
  .animate > .pane {
    transition: flex-basis var(--war-splitter-duration, 0.2s) ease;
  }
  .divider {
    position: relative;
    flex: 0 0 var(--_divider);
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--_line);
    cursor: col-resize;
    touch-action: none;
    user-select: none;
    z-index: 1;
  }
  .divider::before {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline: calc((var(--_divider) - var(--_hit)) / 2);
  }
  [data-orientation='vertical'] > .divider {
    cursor: row-resize;
  }
  [data-orientation='vertical'] > .divider::before {
    inset-inline: 0;
    inset-block: calc((var(--_divider) - var(--_hit)) / 2);
  }
  .divider:hover,
  .divider:focus-visible,
  .divider[data-dragging] {
    background: var(--_active);
  }
  .divider[aria-disabled='true'] {
    cursor: default;
    background: var(--_line);
    opacity: 0.5;
  }
`;
