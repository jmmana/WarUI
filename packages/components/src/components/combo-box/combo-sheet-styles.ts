import { css } from 'lit';

/** Combo box sheet, tree and media-query styles. */
export const comboSheetStyles = css`
  [part='sheet-handle'] {
    inline-size: 2.5rem;
    block-size: 0.25rem;
    margin: 0.5rem auto;
    border-radius: 999px;
    background: var(--war-color-border);
    cursor: grab;
    touch-action: none;
  }
  [part='sheet-backdrop'] {
    position: fixed;
    inset: 0;
    background: color-mix(in srgb, var(--war-color-text) 40%, transparent);
  }
  [part='tree-toggle'] {
    display: inline-block;
    inline-size: 1.25em;
    cursor: pointer;
  }
  [role='row'][part~='option'] {
    display: flex;
    gap: 0.75rem;
  }
  [part~='cell'] {
    flex: 1;
    padding-inline: 0.25rem;
  }
  [part~='cell-active'] {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: -2px;
  }
  [part='sticky-header'] {
    background: var(--war-color-surface);
    font-weight: 600;
    padding-inline: 0.5rem;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([floating-label]) [part='label'] {
      transition: none;
    }
  }
  @media (pointer: coarse) {
    [part~='option'],
    [part='chip-remove'],
    [part='clear'] {
      min-block-size: 44px;
      min-inline-size: 44px;
    }
  }
  @media (forced-colors: active) {
    [part~='option-active'] {
      background: Highlight;
      color: HighlightText;
    }
    [part~='chip'] {
      border-color: CanvasText;
    }
  }
`;
