import { css } from 'lit';

/** Surface, backdrop, variant, radius, and handle styles for WarBottomSheet. */
export const sheetSurfaceStyles = css`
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

`;
