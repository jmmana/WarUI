import { css } from 'lit';

export const bottomSheetStyles = css`
  :host {
    display: contents;
  }
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    color-scheme: dark;
  }
  :host([theme='light']),
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    --war-color-surface: Canvas;
    --war-color-on-surface: CanvasText;
    --war-color-border-subtle: color-mix(in srgb, CanvasText 30%, transparent);
  }
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    --war-color-surface: color-mix(in srgb, CanvasText 9%, Canvas);
  }
  .root {
    position: fixed;
    inset: 0;
    z-index: var(--war-sheet-layer, 1000);
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    max-inline-size: none;
    max-block-size: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden;
    background: transparent;
    color: var(--war-sheet-color, var(--war-color-on-surface));
    pointer-events: none;
  }
  dialog.root::backdrop {
    background: transparent;
  }
  dialog.root:not([open]) {
    display: none;
  }
  :host([contained]) .root {
    position: absolute;
  }
  .edge {
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    touch-action: none;
    cursor: n-resize;
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  :host([contained]) .edge {
    position: absolute;
  }
  .scrim {
    position: absolute;
    inset: 0;
    pointer-events: auto;
    background: var(
      --war-sheet-backdrop,
      color-mix(in srgb, CanvasText 45%, transparent)
    );
    opacity: 0;
    transition: opacity var(--war-sheet-duration, 240ms) ease;
  }
  .scrim.blur {
    backdrop-filter: blur(var(--war-sheet-backdrop-blur, 6px));
  }
  .scrim.transparent {
    background: transparent;
  }
  .root[data-visible] .scrim {
    opacity: var(--war-sheet-scrim-progress, 1);
  }
  .panel {
    position: absolute;
    inset-block-end: var(--war-sheet-bottom, 0px);
    inset-inline: 0;
    margin-inline: auto;
    display: flex;
    flex-direction: column;
    inline-size: min(100%, var(--war-sheet-max-width, 40rem));
    min-inline-size: min(100%, var(--war-sheet-min-width, 0px));
    pointer-events: auto;
    background: var(--war-sheet-background, var(--war-color-surface));
    border: 1px solid
      var(--war-sheet-border, var(--war-color-border-subtle, transparent));
    border-block-end: 0;
    border-start-start-radius: var(--war-sheet-radius, 1rem);
    border-start-end-radius: var(--war-sheet-radius, 1rem);
    box-shadow: var(
      --war-sheet-shadow,
      0 -8px 32px color-mix(in srgb, CanvasText 22%, transparent)
    );
    transform: translate3d(0, 100%, 0);
    transition:
      transform var(--war-sheet-duration, 240ms) ease,
      height var(--war-sheet-duration, 240ms) ease,
      border-radius var(--war-sheet-duration, 240ms) ease;
  }
  .panel.align-start {
    margin-inline: 0 auto;
  }
  .panel.align-end {
    margin-inline: auto 0;
  }
  .root[data-visible] .panel {
    transform: translate3d(0, var(--war-sheet-offset, 0px), 0);
  }
  .root[data-dragging] .panel {
    transition: none;
    will-change: transform;
    user-select: none;
  }
  .root[data-dragging] .scrim,
  .root.instant .panel,
  .root.instant .scrim {
    transition: none;
  }
  .root[data-swipe-x] .panel {
    transform: translate3d(var(--war-sheet-x, 0px), 0, 0);
  }

  /* Surface variants */
  .panel.floating {
    inset-block-end: calc(var(--war-sheet-bottom, 0px) + 0.75rem);
    inline-size: min(calc(100% - 1.5rem), var(--war-sheet-max-width, 40rem));
    border-block-end: 1px solid
      var(--war-sheet-border, var(--war-color-border-subtle, transparent));
    border-radius: var(--war-sheet-radius, 1rem);
  }
  .panel.glass {
    background: var(--war-sheet-background, var(--war-color-surface));
  }
  @supports (backdrop-filter: blur(1px)) {
    .panel.glass {
      background: var(
        --war-sheet-background,
        color-mix(in srgb, var(--war-color-surface) 72%, transparent)
      );
      backdrop-filter: blur(18px) saturate(1.4);
    }
  }
  .panel.flush {
    inline-size: 100%;
    --war-sheet-radius: 0px;
    box-shadow: none;
  }
  .panel.radius-none {
    --war-sheet-radius: 0px;
  }
  .panel.radius-sm {
    --war-sheet-radius: 0.375rem;
  }
  .panel.radius-md {
    --war-sheet-radius: 0.75rem;
  }
  .panel.radius-lg {
    --war-sheet-radius: 1rem;
  }
  .panel.radius-xl {
    --war-sheet-radius: 1.75rem;
  }
  .panel.flat {
    border-radius: 0;
  }

  /* Handle */
  .handle {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    min-block-size: 44px;
    margin-block-end: -12px;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: grab;
    touch-action: none;
  }
  .handle.outside {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 100%;
    margin: 0;
  }
  .pill {
    display: block;
    inline-size: 2.75rem;
    block-size: 0.3125rem;
    border-radius: 999px;
    background: var(
      --war-sheet-handle-color,
      color-mix(in srgb, currentColor 55%, transparent)
    );
  }
  .handle:focus-visible .pill,
  .root[data-dragging] .pill {
    background: var(--war-sheet-accent, currentColor);
  }
  .handle:focus-visible {
    outline-color: var(--war-sheet-accent, var(--war-color-focus-ring));
  }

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
