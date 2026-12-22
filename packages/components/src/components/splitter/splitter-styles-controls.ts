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
