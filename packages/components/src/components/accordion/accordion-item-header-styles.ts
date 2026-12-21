import { css } from 'lit';

/** Styles of the accordion item header, button and indicator. */
export const accordionItemHeaderStyles = css`
  :host {
    display: block;
    border: var(--war-accordion-item-border, 0);
    border-radius: var(--war-accordion-item-radius, 0);
    border-block-end: var(
      --war-accordion-item-border-block,
      var(--war-border-width) solid var(--war-color-border)
    );
    --war-accordion-accent: var(--war-color-border);
  }
  :host([accent='info']) {
    --war-accordion-accent: var(--war-color-info);
  }
  :host([accent='success']) {
    --war-accordion-accent: var(--war-color-success);
  }
  :host([accent='warning']) {
    --war-accordion-accent: var(--war-color-warning);
  }
  :host([accent='danger']) {
    --war-accordion-accent: var(--war-color-danger);
  }
  :host([accent]:not([accent=''])) {
    border-inline-start: 4px solid var(--war-accordion-accent);
  }
  :host([hidden]) {
    display: none;
  }
  .heading {
    display: flex;
  }
  :host([sticky]) {
    scroll-margin-top: var(--war-accordion-sticky-offset, 0);
  }
  :host([sticky][expanded]) .heading {
    position: sticky;
    top: var(--war-accordion-sticky-offset, 0);
    z-index: 1;
    background: var(--war-color-surface);
  }
  :host([sticky][data-stuck]) .heading {
    box-shadow: var(--war-accordion-stuck-shadow, var(--war-shadow-sm, none));
  }
  :host([data-no-animation]) .panel,
  :host([data-no-animation]) .indicator {
    transition: none !important;
    animation: none !important;
  }
  @media print {
    .drag-handle,
    .select-box,
    .indicator {
      display: none;
    }
    :host([data-print-break]) {
      break-before: page;
    }
    .panel {
      transition: none;
      animation: none;
    }
  }
  .error-badge {
    color: var(--war-color-danger, currentColor);
    font-size: 0.85em;
    margin-inline: var(--war-space-xs);
  }
  .drag-handle {
    cursor: grab;
    touch-action: none;
    flex: none;
  }
  :host([grabbed]) {
    outline: 2px solid var(--war-color-focus-ring);
    opacity: 0.85;
  }
  :host([data-dragging]) {
    opacity: 0.6;
  }
  :host([data-drop='before']) {
    box-shadow: 0 -2px 0 var(--war-color-focus-ring);
  }
  :host([data-drop='after']) {
    box-shadow: 0 2px 0 var(--war-color-focus-ring);
  }
  button {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--war-space-sm);
    min-block-size: 2.75rem;
    padding: var(--war-accordion-pad-block, var(--war-space-sm))
      var(--war-accordion-pad-inline, var(--war-space-md));
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    background: var(--war-accordion-item-hover, transparent);
  }
  button:focus-visible {
    outline: var(--war-focus-width, 2px) solid var(--war-color-focus-ring);
    outline-offset: -2px;
  }
  .heading.zone {
    align-items: center;
  }
  .heading.zone .text {
    flex: 1;
    padding: var(--war-accordion-pad-block) var(--war-accordion-pad-inline);
  }
  .heading.zone button {
    flex: none;
    min-inline-size: 2.75rem;
    justify-content: center;
  }
  button:disabled,
  button[aria-disabled='true'] {
    cursor: default;
  }
  button:disabled {
    opacity: 0.55;
  }
  .text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-inline-size: 0;
  }
  .text.inline {
    flex-direction: row;
    align-items: baseline;
    gap: var(--war-space-sm);
  }
  .subtitle {
    font-size: 0.875em;
    opacity: 0.8;
  }
  .inline .subtitle {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    min-inline-size: 0;
  }
  .indicator {
    inline-size: 0.5em;
    block-size: 0.5em;
    flex: none;
    border-inline-end: 2px solid currentColor;
    border-block-end: 2px solid currentColor;
    transform: rotate(45deg);
    transition: transform var(--war-accordion-indicator-duration, 200ms);
  }
  .indicator.custom {
    inline-size: auto;
    block-size: auto;
    border: 0;
    transform: none;
  }
  button[aria-expanded='true'] .indicator.custom {
    transform: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .indicator {
      transition: none;
    }
  }
  button[aria-expanded='true'] .indicator {
    transform: rotate(225deg);
  }
`;
