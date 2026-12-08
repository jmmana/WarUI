import { css } from 'lit';

export const listBoxStyles = css`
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
  .base[data-size='sm'] {
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .base[data-size='lg'] {
    font-size: var(--war-font-size-lg, 1.25rem);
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
  .virtual .option {
    block-size: var(--item-height);
    min-block-size: 0;
    overflow: hidden;
  }
  .description {
    font-size: 0.85em;
    opacity: 0.8;
  }
  .meta {
    margin-inline-start: auto;
    font-size: 0.85em;
    white-space: nowrap;
  }
  .avatar,
  .swatch {
    inline-size: 1.75rem;
    block-size: 1.75rem;
    border-radius: 50%;
    flex: none;
    display: grid;
    place-items: center;
    border: 1px solid var(--_border);
    font-size: 0.75em;
    object-fit: cover;
  }
  .swatch {
    background: var(--swatch);
    border-radius: var(--_radius);
  }
  .box {
    inline-size: 1em;
    flex: none;
    text-align: center;
  }
  mark {
    background: var(--war-color-warning, var(--_theme-warning));
    color: var(--_surface);
    border-radius: 2px;
  }
  .base[data-match-style='bold'] mark {
    background: none;
    color: inherit;
    font-weight: 800;
  }
  .base[data-match-style='underline'] mark {
    background: none;
    color: inherit;
    text-decoration: underline;
  }
  .separator {
    border-block-start: 1px solid var(--_border);
    margin-block: 0.25rem;
  }
  .group {
    display: flex;
    gap: 0.35rem;
    align-items: center;
    padding: 0.3rem 0.5rem;
    font-size: 0.8em;
    font-weight: 700;
    text-transform: uppercase;
    cursor: pointer;
  }
  .state {
    padding: 0.75rem;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    align-items: center;
  }
  button,
  input,
  textarea,
  select {
    font: inherit;
    color: var(--_text);
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.15rem 0.5rem;
    min-block-size: 1.75rem;
  }
  input[type='search'],
  select {
    inline-size: 100%;
  }
  button[aria-pressed='true'] {
    border: 2px solid var(--_accent);
  }
  .tip {
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    padding: 0.35rem 0.5rem;
    font-size: 0.9em;
  }
  .menu {
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    display: grid;
    padding: 0.25rem;
  }
  progress {
    inline-size: 100%;
    accent-color: var(--_accent);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .base[data-disabled] {
    opacity: 0.6;
  }
  .base[data-motion='reduce'] * {
    transition: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .base:not([data-motion='full']) * {
      transition: none !important;
    }
  }
  .base[data-forced='active'] .list {
    border-color: CanvasText;
    background: Canvas;
    color: CanvasText;
  }
  .base[data-forced='active'] .option[aria-selected='true'] {
    background: Highlight;
    color: HighlightText;
  }
  @media (forced-colors: active) {
    .option[aria-selected='true'] {
      background: Highlight;
      color: HighlightText;
    }
  }
  @media (max-width: 30rem) {
    :host {
      inline-size: 100%;
    }
  }
`;
