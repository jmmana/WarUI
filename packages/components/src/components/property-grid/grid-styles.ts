import { diagnosticsStyles } from './diagnostics-styles.js';
import { css } from 'lit';
import { indicatorStyles } from './indicator-styles.js';
import { infoStyles } from './info-styles.js';
import { panelStyles } from './panel-styles.js';
import { rowStyles } from './row-styles.js';
import { bidiStyles } from './bidi-styles.js';

const layoutStyles = css`
  .columns {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  ${diagnosticsStyles}
  .scroller {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
  }
  .content {
    position: relative;
  }
  /* A window of rows needs a height; rows are at least one size. */
  .scroller[data-virtual] {
    max-block-size: var(--war-property-grid-height, 30rem);
  }
  [data-virtual] :is([part~='row'], [part='category']) {
    box-sizing: border-box;
    min-block-size: var(--war-property-grid-row-height, 2.25rem);
  }
  .with-history {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--war-space-2, 0.5rem);
  }
  .with-history > :first-child {
    flex: 3 1 16rem;
    min-inline-size: 0;
  }
  [part='history'] {
    flex: 1 1 10rem;
    max-block-size: 20rem;
    overflow: auto;
    border: 1px solid var(--war-color-border);
  }
  [part='history-entry'] {
    padding: var(--war-space-1, 0.25rem) var(--war-space-2, 0.5rem);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    cursor: pointer;
  }
  [part='history-entry'][aria-current] {
    font-weight: 600;
    background: var(--war-color-surface-variant);
  }
  [part='history-entry'][aria-describedby] {
    opacity: 0.7;
    font-style: italic;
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
    /* Gives up height when the grid is shorter than what it holds. */
    flex: 0 1 auto;
    min-block-size: 0;
    block-size: 4.75rem;
    overflow: auto;
    padding: var(--war-space-2, 0.5rem) var(--war-space-3, 0.75rem);
    border-block-start: 1px solid var(--war-color-border);
    font-size: 0.875em;
    overflow-wrap: anywhere;
  }
  [part='description'] :is(p, h1, h2, h3, h4, h5, h6) {
    margin: 0;
  }
  [part='description'] :is(h1, h2, h3, h4, h5, h6) {
    font-size: inherit;
  }
  [part='description-lines'] {
    white-space: pre-line;
  }
  [part='description-text'] :is(ul, ol, pre, table) {
    margin: 0;
  }
  [part='description-text'] pre {
    max-block-size: 6rem;
    overflow: auto;
  }
  [part='description-text'] img {
    max-inline-size: 100%;
  }
  [part='description-text'] :is(th, td) {
    border: 1px solid var(--war-color-border);
    padding-inline: var(--war-space-1, 0.25rem);
  }
  [part='help-heading'] {
    font-weight: 600;
  }
  [part='description-placeholder'] {
    color: var(--war-color-on-surface-subtle, inherit);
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

/** The parts that data binding adds: links, keys, conflicts and apply/discard. */
const bindingStyles = css`
  .pending {
    display: flex;
    justify-content: flex-end;
    gap: var(--war-space-2, 0.5rem);
    padding: var(--war-space-2, 0.5rem);
    border-block-start: 1px solid var(--war-color-border);
  }
  .pending button,
  [part='conflict'] button,
  [part='source-conflict'] button,
  [part='guard'] button,
  [part='retry'] {
    padding-inline: var(--war-space-2, 0.5rem);
  }
  .link {
    border: 0;
    background: none;
    color: var(--war-color-primary);
    text-decoration: underline;
  }
  .key {
    min-inline-size: 0;
    inline-size: 100%;
    padding: 0 var(--war-space-2, 0.5rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
  }
  [part='guard'] {
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
    color: var(--war-color-text);
  }
  [part='guard'] button {
    margin-inline-end: var(--war-space-2, 0.5rem);
    min-block-size: 2rem;
  }
  [part='conflict'],
  [part='source-conflict'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-2, 0.5rem);
    padding-block: var(--war-space-2, 0.5rem);
    font-size: 0.875em;
    overflow-wrap: anywhere;
  }
  [part~='recomputed'] [part='value'] {
    animation: war-recomputed 1s ease-out;
  }
  @keyframes war-recomputed {
    from {
      background: color-mix(in srgb, var(--war-color-primary) 22%, transparent);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part~='recomputed'] [part='value'] {
      animation: none;
    }
  }
`;

export const gridStyles = css`
  ${layoutStyles}
  ${rowStyles} ${bidiStyles} ${indicatorStyles} ${infoStyles} ${panelStyles}
  ${bindingStyles}
  .variants {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .variants label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .hidden-text {
    position: absolute;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
