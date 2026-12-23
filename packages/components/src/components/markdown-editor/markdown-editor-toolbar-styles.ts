import { css } from 'lit';

/** Styles of the toolbar, adopted when the toolbar feature loads. */
export const markdownToolbarStyles = css`
  .toolbar-anchor {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    min-inline-size: 0;
  }
  /* One row is 2.75rem, the space the editor keeps before this code arrives. */
  .toolbar {
    align-self: stretch;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 0.25rem;
    box-sizing: border-box;
    block-size: 2.75rem;
    overflow: hidden;
    padding: 0.25rem;
    border-block-end: 1px solid var(--war-color-border, ButtonBorder);
  }
  .toolbar[data-overflow='wrap'] {
    flex-wrap: wrap;
    block-size: auto;
    min-block-size: 2.75rem;
  }
  .toolbar[data-overflow='scroll'] {
    overflow-x: auto;
    scrollbar-width: none;
  }
  .toolbar .group {
    display: contents;
  }
  .toolbar button,
  .toolbar-menu button {
    flex: none;
    min-inline-size: 2rem;
    min-block-size: 2rem;
    padding: 0.25rem 0.5rem;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--war-radius, 4px);
    cursor: pointer;
  }
  .toolbar button:hover:not([aria-disabled='true']),
  .toolbar-menu button:hover:not([aria-disabled='true']) {
    border-color: var(--war-color-border, ButtonBorder);
  }
  .toolbar button:focus-visible,
  .toolbar-menu button:focus-visible {
    outline: 2px solid var(--war-color-focus, var(--war-color-primary, Highlight));
    outline-offset: -2px;
  }
  .toolbar button[aria-pressed='true'],
  .toolbar button[aria-pressed='mixed'],
  .toolbar-menu button[aria-checked='true'] {
    background: color-mix(in srgb, currentColor 16%, transparent);
    border-color: var(--war-color-border, ButtonBorder);
  }
  .toolbar button[aria-disabled='true'],
  .toolbar-menu button[aria-disabled='true'] {
    opacity: 0.45;
    cursor: default;
  }
  .toolbar button[hidden] {
    display: none;
  }
  .toolbar .separator {
    flex: none;
    inline-size: 1px;
    block-size: 1.5rem;
    background: var(--war-color-border, ButtonBorder);
  }
  .toolbar .more {
    margin-inline-start: auto;
  }
  /* Fixed with no insets: it opens at its place in the flow, and the editor's
     own box does not cut it off. */
  .toolbar-menu {
    position: fixed;
    margin-block-start: 2.75rem;
    z-index: 2;
    display: flex;
    flex-direction: column;
    max-block-size: 16rem;
    overflow-y: auto;
    padding: 0.25rem;
    color: var(--war-color-text, CanvasText);
    background: var(--war-color-surface, Canvas);
    border: 1px solid var(--war-color-border, ButtonBorder);
    border-radius: var(--war-radius, 4px);
    box-shadow: 0 4px 12px color-mix(in srgb, CanvasText 20%, transparent);
  }
  .toolbar-menu button {
    text-align: start;
  }
`;
