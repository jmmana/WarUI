import { css } from 'lit';

export const bottomSheetCoreStyles = css`
  :host {
    display: contents;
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
    container-type: inline-size;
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
  }
  @media (forced-colors: active) {
    .panel {
      border: 2px solid CanvasText;
    }
  }
`;
