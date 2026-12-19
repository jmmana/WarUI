import { css } from 'lit';

/** Second block of the listBoxStyles styles. */
export const listBoxStylesMore = css`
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
