import { css } from 'lit';

/** Styles for the theme mobile group of the picker. */
export const themeMobileStyles = css`
  .panel {
    touch-action: pan-y;
  }
  :host([data-pointer='coarse']) .cell,
  :host([data-pointer='coarse']) .panel button {
    min-block-size: 2.75rem;
    min-inline-size: 2.75rem;
  }
  /* The overlay anchors every panel; a sheet belongs to the bottom edge. */
  [part='sheet'] {
    inset: auto 0 0 !important;
    margin: 0 !important;
    box-sizing: border-box;
    padding-block-end: max(
      var(--war-space-sm, 0.5rem),
      env(safe-area-inset-bottom)
    );
    padding-inline: max(var(--war-space-sm, 0.5rem), env(safe-area-inset-left));
    overscroll-behavior: contain;
  }
  [part='sheet'][data-presentation='fullscreen'] {
    inset: 0 !important;
  }
  [part='grabber'] {
    display: block;
    inline-size: 3rem;
    block-size: 1.5rem;
    margin: 0 auto;
    border: 0;
    background: transparent;
    color: inherit;
    touch-action: none;
  }
  @media (orientation: landscape) and (max-height: 30rem) {
    [part='sheet'] {
      max-block-size: 100dvh;
      overflow: auto;
    }
    [part='sheet'] .cell {
      min-block-size: 2rem;
    }
  }
  .panel[data-variant='mobile'] [part='actions'],
  .panel[data-variant='mobile'] [part='footer'] {
    position: sticky;
    inset-block-end: 0;
    background: var(--war-color-surface);
  }
  .panel[data-variant='mobile'] + *,
  :host([data-variant='mobile']) [part='input'] {
    font-size: max(16px, 1em);
  }
  [part='wheel'] {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
  }
  [part='wheel'] [role='listbox'] {
    block-size: 11rem;
    overflow-y: auto;
    scroll-snap-type: y mandatory;
    overscroll-behavior: contain;
    touch-action: pan-y;
    display: flex;
    flex-direction: column;
  }
  [part='wheel'] [role='option'] {
    flex: 0 0 2.75rem;
    scroll-snap-align: center;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    min-inline-size: 4rem;
  }
  [part='wheel'] [aria-selected='true'] {
    border-block: 2px solid var(--war-color-on-surface);
    font-weight: 700;
  }
  @media (prefers-reduced-motion: reduce) {
    .panel {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto;
    }
  }
  @media (forced-colors: active) {
    .cell[data-selected] {
      background: var(--war-color-primary);
      color: var(--war-color-on-primary);
    }
    .cell[data-today] {
      border-color: var(--war-color-primary);
    }
    [part='presets'] button[aria-pressed='true'] {
      border-color: var(--war-color-primary);
    }
  }
`;
