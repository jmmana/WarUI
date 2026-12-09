import { css } from 'lit';

export const splitterStyles = css`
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
    outline: 2px dashed var(--war-color-accent, currentColor);
    outline-offset: -2px;
  }
  .pane[data-zone='start'] {
    box-shadow: inset 0.5rem 0 0 var(--war-color-accent, currentColor);
  }
  .pane[data-zone='end'] {
    box-shadow: inset -0.5rem 0 0 var(--war-color-accent, currentColor);
  }
  .head [role='tablist'] {
    display: flex;
    flex: 1;
    gap: 0.125rem;
  }
  .head [role='tab'][aria-selected='true'] {
    font-weight: 600;
    border-block-end: 2px solid currentColor;
  }
  .float {
    position: absolute;
    z-index: 3;
    inline-size: min(20rem, 80%);
    max-block-size: 80%;
    display: flex;
    flex-direction: column;
    background: var(--_surface, Canvas);
    color: inherit;
    border: 1px solid var(--_border);
    box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 0.25);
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
  .grip {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 3px;
    pointer-events: none;
  }
  .grip i {
    inline-size: 3px;
    block-size: 3px;
    border-radius: 50%;
    background: var(--_text);
  }
  .grip[data-grip='lines'] {
    flex-direction: row;
    gap: 1px;
  }
  .grip[data-grip='lines'] i {
    inline-size: 1px;
    block-size: 16px;
    border-radius: 0;
  }
  [data-orientation='vertical'] > .divider .grip {
    flex-direction: row;
  }
  [data-orientation='vertical'] > .divider .grip[data-grip='lines'] {
    flex-direction: column;
  }
  [data-orientation='vertical'] > .divider .grip[data-grip='lines'] i {
    inline-size: 16px;
    block-size: 1px;
  }
  .toggles {
    position: absolute;
    inset-inline-start: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  [data-orientation='vertical'] > .divider .toggles {
    flex-direction: row;
    inset-inline-start: 0.5rem;
  }
  .divider:not([data-orientation]) .toggles {
    inset-block-start: 0.5rem;
  }
  .toggles button {
    min-block-size: 1.5rem;
    min-inline-size: 1.5rem;
    padding: 0;
    line-height: 1;
  }
  .tip {
    position: absolute;
    inset-block-end: 0.5rem;
    padding: 0.125rem 0.375rem;
    white-space: nowrap;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    color: var(--_text);
    visibility: hidden;
    pointer-events: none;
  }
  .divider:hover .tip,
  .divider:focus-visible .tip,
  .divider[data-dragging] .tip {
    visibility: visible;
  }
  .ghost {
    position: absolute;
    inset-block: 0;
    inline-size: var(--_divider);
    background: var(--_active);
    opacity: 0.6;
    pointer-events: none;
    z-index: 3;
  }
  [data-orientation='vertical'] > .ghost {
    inset-block: auto;
    inset-inline: 0;
    inline-size: auto;
    block-size: var(--_divider);
  }
  /* Frames and embedded content must not take the pointer while dragging. */
  .panes[data-resizing] .pane {
    pointer-events: none;
    user-select: none;
  }
  .restore {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .pane[data-drawer] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: min(80%, 20rem);
    background: var(--_surface);
    border-inline-end: 1px solid var(--_border);
    transform: translateX(-105%);
    transition: transform 0.2s;
    visibility: hidden;
    z-index: 4;
  }
  [dir='rtl'] .pane[data-drawer] {
    transform: translateX(105%);
  }
  .pane[data-drawer][data-open] {
    transform: none;
    visibility: visible;
  }
  :host([safe-areas]) .panes {
    padding: calc(env(safe-area-inset-top) + var(--_offset, 0px))
      env(safe-area-inset-right)
      calc(env(safe-area-inset-bottom) + var(--_offset, 0px))
      env(safe-area-inset-left);
  }
  :host([keyboard-avoidance]) .panes {
    padding-block-end: calc(
      var(--_keyboard, 0px) + var(--_offset, 0px) + var(--_safe-bottom, 0px)
    );
  }
  :host([keyboard-avoidance][safe-areas]) .panes {
    padding-block-end: calc(
      env(safe-area-inset-bottom) + var(--_keyboard, 0px) + var(--_offset, 0px)
    );
  }
  .kit[data-forced='active'] .divider {
    background: ButtonText;
  }
  @media (forced-colors: active) {
    .divider {
      forced-color-adjust: none;
      background: ButtonText;
    }
    .divider:focus-visible {
      background: Highlight;
    }
  }
  @media print {
    :host {
      block-size: auto;
    }
    .panes {
      flex-direction: column !important;
      overflow: visible;
    }
    .pane {
      flex-basis: auto !important;
      overflow: visible;
    }
    .divider,
    .restore {
      display: none;
    }
  }
  :host([data-print-preview]) {
    block-size: auto;
  }
  :host([data-print-preview]) .panes {
    flex-direction: column;
    overflow: visible;
  }
  :host([data-print-preview]) .pane {
    flex-basis: auto !important;
    overflow: visible;
  }
  :host([data-print-preview]) .divider,
  :host([data-print-preview]) .restore {
    display: none;
  }
`;
