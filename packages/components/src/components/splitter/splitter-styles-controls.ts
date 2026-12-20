import { css } from 'lit';

/** Grip, toggle buttons, tooltips, ghost, drawer, safe areas, print, and forced-colors styles. */
export const splitterControlsStyles = css`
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
