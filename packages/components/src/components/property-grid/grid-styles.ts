import { css } from 'lit';
import { rowStyles } from './row-styles.js';

const layoutStyles = css`
  .scroller {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
  }
  .content {
    position: relative;
  }
  [part='splitter'] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(var(--_name-width) - 0.25rem);
    inline-size: 0.5rem;
    cursor: col-resize;
    touch-action: none;
  }
  [part='splitter']::after {
    content: '';
    display: block;
    block-size: 100%;
    inline-size: 1px;
    margin-inline: auto;
    background: var(--war-color-border);
  }
  [part='splitter']:is(:hover, :focus-visible)::after {
    inline-size: 3px;
    background: var(--war-color-primary);
  }
  [part='description'] {
    flex: none;
    block-size: 4.75rem;
    overflow: auto;
    padding: var(--war-space-2, 0.5rem) var(--war-space-3, 0.75rem);
    border-block-start: 1px solid var(--war-color-border);
    font-size: 0.875em;
  }
  [part='description'] p {
    margin: 0;
    white-space: pre-line;
  }
  .hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
    padding: 0;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    line-height: 1;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

export const gridStyles = css`
  ${layoutStyles}
  ${rowStyles}
`;
