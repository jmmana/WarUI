import { css } from 'lit';

export const rowStyles = css`
  @keyframes war-property-added {
    from {
      outline: 2px solid var(--war-color-primary);
      outline-offset: -2px;
    }
    to {
      outline: 2px solid transparent;
      outline-offset: -2px;
    }
  }
  [part~='added'] {
    animation: war-property-added 2s ease-out;
  }
  @media (prefers-reduced-motion: reduce) {
    [part~='added'] {
      animation: none;
    }
  }

  @keyframes war-property-revealed {
    from {
      background: var(--war-color-primary);
    }
  }
  [part~='revealed'] {
    outline: 2px solid var(--war-color-primary);
    outline-offset: -2px;
    animation: war-property-revealed 0.6s ease-out;
  }
  @media (prefers-reduced-motion: reduce) {
    [part~='revealed'] {
      animation: none;
    }
  }

  [part~='row'],
  [part='category'] {
    border-block-end: 1px solid var(--war-color-border);
    min-block-size: var(--war-property-grid-row-height, 2.25rem);
  }
  :host([density='compact']) :is([part~='row'], [part='category']) {
    min-block-size: var(--war-property-grid-row-height, 1.75rem);
    font-size: 0.875em;
  }
  /* Headings span both columns, so they cover the splitter. */
  [part='category'] {
    position: relative;
    z-index: 1;
  }
  [part~='row'] {
    display: grid;
    grid-template-columns: var(--_name-width) minmax(0, 1fr);
    align-items: stretch;
  }
  [part~='row']:has(.menu) {
    position: relative;
  }
  .menu {
    position: absolute;
    z-index: 2;
    inset-block-start: 100%;
    inset-inline-start: var(--war-space-2, 0.5rem);
    padding: var(--war-space-1, 0.25rem);
    border: 1px solid var(--war-color-outline, currentColor);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  .menu button {
    min-block-size: 2rem;
    font: inherit;
  }
  [data-row]:not(:hover, :focus-within) .on-hover {
    opacity: 0;
  }
  @media (hover: none) {
    [data-row] .on-hover {
      opacity: 1 !important;
    }
  }
  [part~='row']:focus-within {
    background: color-mix(in srgb, var(--war-color-primary) 8%, transparent);
  }
  [part~='row']:focus-visible,
  [part='category']:focus-visible {
    outline-offset: -2px;
  }
  [part='category'] > div {
    display: flex;
    align-items: center;
    gap: var(--war-space-2, 0.5rem);
    min-block-size: inherit;
    padding-inline: var(--war-space-2, 0.5rem);
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 7%,
      var(--war-color-surface)
    );
    font-weight: 600;
  }
  .heading {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .count {
    font-weight: 400;
    opacity: 0.75;
  }
  [part='name'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-1, 0.25rem);
    min-inline-size: 0;
    padding-inline: calc(
        var(--war-space-2, 0.5rem) + var(--_level) *
          var(--war-property-grid-indent, 1rem)
      )
      var(--war-space-2, 0.5rem);
  }
  .label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part~='changed'] .label {
    font-weight: 700;
  }
  [part] .label.war-pg-highlight {
    font-weight: inherit;
  }
  [part] .label.war-pg-nondefault {
    font-weight: 700;
  }
  .label.war-pg-dirty {
    text-decoration: underline dotted;
  }
  [part~='hidden'] {
    opacity: 0.6;
  }
  .tip,
  .bubble {
    display: none;
    position: fixed;
    inset: auto;
    max-inline-size: min(20rem, 90vw);
    margin: 0;
    padding: var(--war-space-2, 0.5rem);
    border: 1px solid var(--war-color-outline, currentColor);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    white-space: normal;
  }
  .tip[data-open],
  .bubble[data-open] {
    display: block;
  }
  .split {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
  }
  .split > .scroller {
    flex: 3 1 16rem;
    min-inline-size: 0;
  }
  .split > [part='description'] {
    flex: 1 1 10rem;
  }
  [part='description'] {
    max-block-size: 10rem;
    overflow: auto;
  }
  .lock,
  .badge {
    flex: none;
    font-size: 0.8em;
  }
  .badge {
    padding-inline: var(--war-space-1, 0.25rem);
    border: 1px solid currentColor;
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  .dot {
    flex: none;
    inline-size: 0.4rem;
    block-size: 0.4rem;
    border-radius: 50%;
    background: var(--war-color-primary);
  }
  .required {
    color: var(--war-color-danger);
  }
  .chevron,
  .gap {
    flex: none;
    inline-size: 1rem;
    block-size: 1.5rem;
  }
  .chevron {
    display: inline-grid;
    place-items: center;
    cursor: pointer;
  }
  .chevron::before {
    content: '';
    inline-size: 0.35rem;
    block-size: 0.35rem;
    border: solid currentColor;
    border-width: 0 2px 2px 0;
    rotate: -45deg;
  }
  .chevron:dir(rtl)::before {
    rotate: 135deg;
  }
  .chevron[data-open='true']::before {
    rotate: 45deg;
  }
  [part='value'] {
    min-inline-size: 0;
    padding: var(--war-space-1, 0.25rem) var(--war-space-2, 0.5rem);
    align-content: center;
  }
  .line {
    display: flex;
    align-items: center;
    gap: var(--war-space-1, 0.25rem);
  }
  :is(input, select, textarea)[part='editor'] {
    flex: 1;
    min-inline-size: 0;
    min-block-size: 1.5rem;
    padding-inline: var(--war-space-1, 0.25rem);
    border: 1px solid transparent;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
    color: inherit;
    font: inherit;
  }
  :is(input, select, textarea)[part='editor']:not(:disabled, [readonly]):is(
      :hover,
      :focus
    ) {
    border-color: var(--war-color-border);
    background: var(--war-color-surface);
  }
  input[type='checkbox'][part='editor'] {
    flex: none;
    inline-size: 1.1rem;
    min-block-size: 1.1rem;
    accent-color: var(--war-color-primary);
  }
  option {
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  :is(input, textarea)[readonly],
  :is(input, select):disabled,
  .summary {
    opacity: 0.75;
  }
  .summary {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding-inline: var(--war-space-1, 0.25rem);
  }
  [aria-invalid='true'][part='editor'] {
    border-color: var(--war-color-danger);
  }
  [part='value'] [part='error'] {
    padding: 0;
    color: var(--war-color-danger);
    font-size: 0.8125em;
  }
  @media (forced-colors: active) {
    [part~='hidden'] {
      opacity: 0.6;
    }
    .lock,
    .badge {
      flex: none;
      font-size: 0.8em;
    }
    .badge {
      padding-inline: var(--war-space-1, 0.25rem);
      border: 1px solid currentColor;
      border-radius: var(--war-radius-sm, 0.25rem);
    }
    .dot {
      background: CanvasText;
    }
  }
`;
