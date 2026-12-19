import { css } from 'lit';

import { listBoxStylesMore } from './list-box-styles-more.js';

const listBoxStylesFirst = css`
  :host {
    display: block;
    inline-size: var(--war-list-box-width, 18rem);
    max-inline-size: 100%;
    --_surface: var(--war-color-surface, var(--_theme-surface));
    --_text: var(--war-color-on-surface, var(--_theme-on-surface));
    --_border: var(--war-color-border, var(--_theme-border));
    --_accent: var(
      --war-list-box-accent,
      var(--war-color-primary, var(--_theme-primary))
    );
    --_selected: var(
      --war-list-box-selected-bg,
      color-mix(in srgb, var(--_accent) 18%, var(--_surface))
    );
    --_radius: var(--war-list-box-radius, var(--war-radius-md, 0.375rem));
    --_row: var(--war-list-box-row-height, 2.25rem);
  }
  :host([hidden]) {
    display: none;
  }
  .base {
    display: grid;
    gap: 0.35rem;
    color: var(--_text);
    font-size: calc(
      var(--war-font-size-md, 1rem) * var(--war-list-box-font-scale, 1)
    );
    line-height: var(--war-list-box-line-height, 1.35);
    font-variant-numeric: tabular-nums;
  }
  .base[data-density='compact'] {
    --_row: 1.6rem;
  }
  .base[data-density='spacious'] {
    --_row: 3rem;
  }
  .base[data-touch='comfortable'] {
    --_row: 2.75rem;
  }
  .base[data-touch='large'] {
    --_row: 3.5rem;
  }
  .base[data-writing='vertical-rl'] .text {
    writing-mode: vertical-rl;
  }
  .label {
    font-weight: 600;
  }
  .hint {
    font-size: 0.85em;
    opacity: 0.85;
  }
  .error {
    color: var(--war-color-danger, var(--_theme-danger));
  }
  .list {
    margin: 0;
    padding: 0.25rem;
    list-style: none;
    overflow: auto;
    max-block-size: var(--war-list-box-height, 18rem);
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    overscroll-behavior: contain;
  }
  .base[data-invalid] .list {
    border-color: var(--war-color-danger, var(--_theme-danger));
    border-width: 2px;
  }
  .base[data-theme='high-contrast'] .list {
    border: 2px solid var(--_text);
  }
  .base[data-theme='high-contrast'] .option[data-active] {
    outline-width: 3px;
  }
  .option {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: var(--_row);
    padding-block: 0.15rem;
    padding-inline: 0.5rem;
    padding-inline-start: calc(0.5rem + var(--level, 0) * 1.25rem);
    border-radius: var(--_radius);
    cursor: pointer;
    color: inherit;
    text-decoration: none;
    transition: background-color 120ms;
  }
  .option:hover {
    background: color-mix(in srgb, var(--_text) 8%, var(--_surface));
  }
  .option[aria-selected='true'],
  .option[aria-checked='true'],
  .option[aria-current='page'] {
    background: var(--_selected);
    font-weight: 600;
  }
  .base[data-indicator='highlight'] .option[aria-selected='true'] {
    box-shadow: inset 3px 0 0 var(--_accent);
  }
  .list:focus-visible .option[data-active],
  .option[data-active] {
    outline: 2px solid var(--war-color-focus-ring, var(--_theme-focus-ring));
    outline-offset: -2px;
  }
  .option[aria-disabled='true'] {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .option[data-match] .text {
    text-decoration: underline wavy var(--_accent);
  }
  .option[data-current] {
    box-shadow: inset 0 0 0 2px var(--_accent);
  }
  .option[data-diff='added'] {
    border-inline-start: 4px solid
      var(--war-color-success, var(--_theme-success));
  }
  .option[data-diff='removed'] {
    border-inline-start: 4px solid var(--war-color-danger, var(--_theme-danger));
    text-decoration: line-through;
  }
  .option[data-diff='changed'] {
    border-inline-start: 4px solid
      var(--war-color-warning, var(--_theme-warning));
  }
  .option[data-read] .text {
    opacity: 0.65;
    font-weight: 400;
  }
  .option[data-over] {
    box-shadow: inset 0 2px 0 var(--_accent);
  }
  .main {
    display: grid;
    flex: 1;
    min-inline-size: 0;
  }
  .text {
    overflow-wrap: anywhere;
  }
  .virtual .main {
    overflow: hidden;
    white-space: nowrap;
  }
`;

export const listBoxStyles = css`${listBoxStylesFirst}${listBoxStylesMore}`;
