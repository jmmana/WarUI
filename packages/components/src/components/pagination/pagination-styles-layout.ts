import { css } from 'lit';

/** Styles (layout) for WarPagination. */
export const PAGINATION_LAYOUT_STYLES = css`
  :host {
    display: block;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  button,
  [part='ellipsis'] {
    display: inline-block;
    min-inline-size: var(--war-control-block-size);
    min-block-size: var(--war-control-block-size);
    text-align: center;
  }
  button,
  select,
  input {
    font: inherit;
    color: inherit;
    background: var(--war-color-surface);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
  }
  select,
  input {
    min-block-size: var(--war-control-block-size);
  }
  input {
    inline-size: 5em;
  }
  button {
    cursor: pointer;
  }
  button[aria-current] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
    font-weight: var(--war-font-weight-semibold);
  }
  button:disabled,
  button[aria-disabled='true'] {
    border-style: dashed;
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  :host(:dir(rtl)) .glyph {
    display: inline-block;
    transform: scaleX(-1);
  }
  .root {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-md);
  }
  .root form,
  .root label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    margin: 0;
  }
  [part='info'][data-placement='start'] {
    order: -1;
  }
  [part='info'][data-placement='end'] {
    margin-inline-start: auto;
    order: 1;
  }
  [part='info'][data-placement='above'] {
    flex-basis: 100%;
    order: -1;
  }
  [part='info'][data-placement='below'] {
    flex-basis: 100%;
    order: 1;
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
  .live {
    position: absolute;
    overflow: hidden;
    inline-size: 1px;
    block-size: 1px;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  button,
  a {
    transition: background-color var(--war-pagination-duration, 150ms);
    border-radius: var(--war-pagination-radius, var(--war-radius-md));
  }
  a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--war-control-block-size);
    min-block-size: var(--war-control-block-size);
    border: var(--war-border-width) solid var(--war-color-border);
    color: inherit;
    text-decoration: none;
  }
  a[aria-current] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
    font-weight: var(--war-font-weight-semibold);
  }
  a[aria-disabled='true'] {
    border-style: dashed;
    color: var(--war-color-on-disabled);
  }
  :focus-visible {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 2px;
  }
  @media (pointer: coarse) {
    button,
    a {
      min-inline-size: 44px;
      min-block-size: 44px;
    }
  }
  :host([size='xs']) {
    --war-control-block-size: 1.5rem;
    font-size: 0.75em;
  }
  :host([size='sm']) {
    --war-control-block-size: 1.75rem;
    font-size: 0.875em;
  }
  :host([size='lg']) {
    --war-control-block-size: 3rem;
    font-size: 1.125em;
  }
  :host([shape='pill']) {
    --war-pagination-radius: 999px;
  }
  :host([shape='square']) {
    --war-pagination-radius: 0;
  }
  :host([appearance='text']) :is(button, a):not([aria-current]) {
    border-color: transparent;
    background: transparent;
  }
  :host([appearance='outlined']) :is(button, a)[aria-current] {
    background: transparent;
    border-width: 2px;
    color: var(--war-color-on-surface);
  }
  :host([appearance='filled']) :is(button, a):not([aria-current]) {
    background: var(--war-color-border);
    border-color: transparent;
    color: var(--war-color-on-surface);
  }
  :host([align='center']) :is(ul, .root) {
    justify-content: center;
  }
  :host([align='end']) :is(ul, .root) {
    justify-content: flex-end;
  }
  :host([align='between']) ul {
    justify-content: space-between;
  }
  :host([orientation='vertical']) ul {
    flex-direction: column;
    align-items: flex-start;
  }
  .dot {
    display: inline-block;
    inline-size: 0.6em;
    block-size: 0.6em;
    border-radius: 50%;
    background: currentColor;
  }
  [part='ellipsis'] select {
    inline-size: 3.5em;
  }
  .sr {
    position: absolute;
    overflow: hidden;
    inline-size: 1px;
    block-size: 1px;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part='size'] button[aria-pressed='true'] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  :host([motion='reduce']) * {
    transition: none;
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none;
    }
  }
  :host([theme='high-contrast']) :is(button, a) {
    background: Canvas;
    border: 2px solid CanvasText;
    color: CanvasText;
  }
  :host([theme='high-contrast']) [aria-current],
  :host([theme='high-contrast']) [aria-pressed='true'] {
    background: Highlight;
    color: HighlightText;
    text-decoration: underline;
  }
  :host([theme='high-contrast']) :focus-visible {
    outline: 4px solid Highlight;
  }
  @media (forced-colors: active) {
    button,
    a {
      border-color: ButtonText;
    }
    [aria-current],
    [aria-pressed='true'] {
      forced-color-adjust: none;
      background: Highlight;
      border-color: Highlight;
      color: HighlightText;
    }
    button:disabled,
    [aria-disabled='true'] {
      color: GrayText;
      border-color: GrayText;
    }
  }
  :host {
    font-family: var(--war-pagination-font-family, inherit);
  }
  ul {
    gap: var(--war-pagination-gap, var(--war-space-xs));
  }
`;
