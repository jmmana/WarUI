import { css } from 'lit';

/** Header, body, footer, split-layout, responsive, and animation styles for WarBottomSheet. */
export const sheetRegionsStyles = css`
  /* Regions */
  header {
    flex: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: var(--war-sheet-padding, 0.75rem 1rem);
    touch-action: none;
    border-block-end: 1px solid transparent;
  }
  header[hidden],
  footer[hidden] {
    display: none;
  }
  .titles {
    flex: 1;
    min-inline-size: 0;
    text-align: start;
  }
  h2 {
    margin: 0;
    font-size: 1.125rem;
  }
  .description {
    margin: 0;
    opacity: 0.85;
  }
  .panel:lang(ar),
  .panel:lang(he) {
    line-height: 1.75;
  }
  .panel:lang(ja),
  .panel:lang(zh),
  .panel:lang(ko) {
    line-height: 1.7;
  }
  .icon {
    flex: none;
    min-inline-size: 44px;
    min-block-size: 44px;
    border: 0;
    border-radius: 0.5rem;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .close-start {
    order: -1;
  }
  .body {
    flex: 1 1 auto;
    min-block-size: 0;
    overflow: auto;
    contain: content;
    overscroll-behavior: contain;
    padding: var(--war-sheet-padding, 0.75rem 1rem);
    padding-inline: max(1rem, env(safe-area-inset-left, 0px))
      max(1rem, env(safe-area-inset-right, 0px));
  }
  .content-sized .body {
    flex: 0 1 auto;
  }
  .no-contain .body {
    overscroll-behavior: auto;
  }
  footer {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5rem;
    padding: var(--war-sheet-padding, 0.75rem 1rem);
    border-block-start: 1px solid transparent;
  }
  .safe footer,
  .safe:not(.has-footer) .body {
    padding-block-end: calc(0.75rem + env(safe-area-inset-bottom, 0px));
  }
  .scrolled-down header {
    border-block-end-color: var(--war-color-border-subtle, currentColor);
  }
  .more-below footer {
    border-block-start-color: var(--war-color-border-subtle, currentColor);
  }
  footer button,
  .state button {
    min-block-size: 44px;
    padding-inline: 1rem;
    border: 1px solid var(--war-color-border-subtle, currentColor);
    border-radius: 0.5rem;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  footer button.primary {
    background: var(--war-sheet-accent, var(--war-color-on-surface));
    color: var(--war-color-surface);
    font-weight: 600;
  }
  footer button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .state {
    flex: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
  }
  .split {
    display: grid;
    grid-template-columns: var(--war-sheet-split, 1fr) 1fr;
    gap: 1rem;
  }
  @container (max-width: 30rem) {
    .split {
      grid-template-columns: 1fr;
    }
  }
  .panel {
    container-type: inline-size;
  }
  .compact {
    --war-sheet-padding: 0.25rem 0.75rem;
  }
  .comfortable {
    --war-sheet-padding: 1rem 1.25rem;
  }
  .scaled {
    scale: 0.94;
    translate: 0 -0.75rem;
  }
  .displaced {
    translate: 0 calc(-1 * var(--war-sheet-displace, 0px));
  }
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .panel,
    .scrim {
      transition: none;
    }
    .scaled {
      scale: 1;
      translate: none;
    }
  }
  @media (forced-colors: active) {
    .panel {
      border: 2px solid CanvasText;
    }
    .scrim {
      background: Canvas;
      opacity: 0.6;
    }
    .pill {
      background: CanvasText;
      border: 1px solid CanvasText;
    }
    .handle:focus-visible,
    .icon:focus-visible {
      outline-color: Highlight;
    }
  }
  @media print {
    .scrim {
      display: none;
    }
    :host([print-mode='hide']) .root {
      display: none;
    }
    :host([print-mode='inline']) .root {
      position: static;
      block-size: auto;
      overflow: visible;
    }
    :host([print-mode='inline']) .panel {
      position: static;
      block-size: auto !important;
      transform: none;
      box-shadow: none;
    }
    :host([print-mode='inline']) .body {
      overflow: visible;
      contain: none;
    }
  }
`;
