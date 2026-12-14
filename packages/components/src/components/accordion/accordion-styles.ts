import { css } from 'lit';

export const accordionStyles = css`
  :host {
    display: block;
    --war-accordion-pad-block: var(--war-space-sm);
    --war-accordion-pad-inline: var(--war-space-md);
  }
  :host([density='compact']) {
    --war-accordion-pad-block: var(--war-space-2xs);
    --war-accordion-pad-inline: var(--war-space-sm);
  }
  :host([density='spacious']) {
    --war-accordion-pad-block: var(--war-space-md);
    --war-accordion-pad-inline: var(--war-space-lg);
  }
  :host([variant='bordered']) {
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    overflow: hidden;
  }
  :host([variant='bordered']) war-accordion-item:last-of-type,
  :host([variant='bordered']) ::slotted(war-accordion-item:last-of-type) {
    border-block-end: 0;
  }
  :host([variant='separated']) {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-sm);
    --war-accordion-item-border: var(--war-border-width) solid
      var(--war-color-border);
    --war-accordion-item-radius: var(--war-radius-md);
  }
  :host([variant='flush']) {
    --war-accordion-item-border-block: 0;
  }
  :host([variant='ghost']) {
    --war-accordion-item-border-block: 0;
    --war-accordion-item-hover: var(--war-color-surface-subtle);
  }
  :host([elevation='1']) {
    box-shadow: var(--war-elevation-sm);
  }
  :host([elevation='2']) {
    box-shadow: var(--war-elevation-md);
  }
  :host([elevation='3']) {
    box-shadow: var(--war-elevation-lg);
  }
  :host([unstyled]) {
    --war-accordion-item-border-block: 0;
    --war-accordion-pad-block: 0;
    --war-accordion-pad-inline: 0;
  }
  :host([orientation='horizontal']) .item-list {
    display: flex;
    flex-direction: row;
    min-inline-size: 0;
    overflow: auto;
  }
  :host([orientation='horizontal']) > slot {
    display: flex;
  }
  :host([orientation='horizontal']) war-accordion-item,
  :host([orientation='horizontal']) ::slotted(war-accordion-item) {
    min-inline-size: 0;
    flex-shrink: 1;
  }
  .skeleton {
    block-size: 2.75rem;
    margin-block-end: var(--war-space-2xs);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface-subtle);
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 0.5;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
    }
  }
  .section {
    font-weight: 600;
    padding-block: var(--war-space-sm);
  }
  :host([sticky-sections]) .section {
    position: sticky;
    top: var(--war-accordion-top, 0px);
    z-index: 2;
    background: var(--war-color-surface);
  }
  :host([sticky-sections][sticky-stacking='replace'])
    .section-block[data-item-stuck]
    .section {
    position: static;
  }
  .section button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
  }
  war-accordion-item[data-section-collapsed] {
    display: none;
  }
  .print-toc {
    display: none;
  }
  @media print {
    .print-toc {
      display: block;
      break-after: page;
    }
    [data-print-break] {
      break-before: page;
    }
    .drag-handle,
    .select-box,
    .section-select,
    .bulk-bar,
    .search {
      display: none;
    }
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .empty,
  .no-results {
    padding: var(--war-space-md);
  }
  .search {
    display: flex;
    gap: var(--war-space-xs);
    padding-block-end: var(--war-space-sm);
  }
  .search input {
    flex: 1;
    min-block-size: 2.5rem;
    padding: var(--war-space-xs) var(--war-space-sm);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
  .search input:focus-visible,
  .search button:focus-visible,
  .no-results button:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  .search button,
  .no-results button {
    min-block-size: 2.5rem;
    padding: var(--war-space-xs) var(--war-space-sm);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    cursor: pointer;
  }
  .search button:disabled {
    cursor: default;
    opacity: 0.5;
  }
  .summary {
    color: var(--war-color-on-surface-muted);
    font-size: 0.875em;
  }
  .summary:empty {
    display: none;
  }
`;

export const accordionItemStyles = css`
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
  .panel {
    display: grid;
    grid-template-rows: 0fr;
    visibility: hidden;
    transition:
      grid-template-rows var(--war-accordion-duration, 0ms)
        var(--war-accordion-easing, ease),
      visibility 0s linear var(--war-accordion-duration, 0ms);
  }
  :host([expanded]) .panel {
    grid-template-rows: 1fr;
    visibility: visible;
    transition:
      grid-template-rows
        var(--war-accordion-expand-duration, var(--war-accordion-duration, 0ms))
        var(--war-accordion-easing, ease),
      visibility 0s;
  }
  :host(:not([ready])) .panel,
  :host([data-instant]) .panel {
    transition: none;
  }
  :host([expanded]:not([ready])) .panel {
    transition: none;
  }
  :host([animation-strategy='compositor']) .panel,
  :host([animation-strategy='compositor']) .panel-inner {
    transition: none;
  }
  :host([animation-strategy='compositor'][data-closing]) .panel {
    grid-template-rows: 1fr;
  }
  :host([animation-strategy='compositor'][data-closing]) .panel-inner {
    opacity: 1;
  }
  :host([expanded]:not([animation-strategy='compositor'])) .panel-inner {
    max-block-size: var(--war-accordion-content-height, none);
  }
  :host(:not([data-scroll-anchoring])) {
    overflow-anchor: none;
  }
  :host([data-scroll-anchoring]) {
    overflow-anchor: auto;
  }
  :host([data-instant-height]) .panel-inner {
    transition: none;
  }
  .panel-inner {
    overflow: hidden;
    min-block-size: 0;
    opacity: var(--war-accordion-closed-opacity, 1);
    transition:
      opacity var(--war-accordion-duration, 0ms)
        var(--war-accordion-easing, ease),
      max-block-size var(--war-accordion-duration, 0ms)
        var(--war-accordion-easing, ease);
  }
  :host([expanded]) .panel-inner {
    opacity: 1;
  }
  .text {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    white-space: normal;
  }
  .indicator {
    flex-shrink: 0;
    align-self: center;
    order: var(--war-accordion-icon-position, 0);
  }
  :host([header-wrap='truncate']) .text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .panel-content {
    overflow-x: auto;
    max-inline-size: 100%;

    padding: var(--war-space-sm)
      var(--war-accordion-pad-inline, var(--war-space-md)) var(--war-space-md);
  }
  @media (prefers-reduced-motion: reduce) {
    .panel,
    .panel-inner {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    :host {
      border-color: CanvasText;
    }
    button:focus-visible {
      outline-color: Highlight;
    }
    .indicator {
      border-color: ButtonText;
    }
  }
  .spinner,
  .error {
    display: flex;
    align-items: center;
    gap: var(--war-space-sm);
  }
  .ring {
    inline-size: var(--war-spinner-size, 1rem);
    block-size: var(--war-spinner-size, 1rem);
    border: 2px solid var(--war-color-border);
    border-block-start-color: var(--war-color-primary);
    border-radius: var(--war-radius-full);
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ring {
      animation-duration: 3s;
    }
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .full-title {
    display: none;
  }
  :host([header-text-overflow='ellipsis']:focus-within) .full-title,
  :host([header-text-overflow='ellipsis']:hover) .full-title,
  :host([header-text-overflow='clamp']:focus-within) .full-title,
  :host([header-text-overflow='clamp']:hover) .full-title {
    display: block;
    overflow-wrap: anywhere;
  }
  :host([header-text-overflow='ellipsis']) .title {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :host([header-text-overflow='clamp']) .title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--war-accordion-header-lines, 2);
    overflow: hidden;
    overflow-wrap: anywhere;
  }
  :host([data-writing-mode-aware][expanded]) .panel-inner,
  :host([data-orientation='horizontal'][expanded]) .panel-inner {
    max-block-size: none;
    min-inline-size: 0;
  }
  :host([data-writing-mode-aware]) .panel {
    display: block;
    block-size: 0;
    interpolate-size: allow-keywords;
    visibility: visible;
    overflow: clip;
    transition: block-size var(--war-accordion-duration, 0ms);
  }
  :host([data-writing-mode-aware][expanded]) .panel {
    block-size: auto;
  }
  :host([data-orientation='horizontal']) {
    display: flex;
    flex-direction: row;
  }
  :host([data-orientation='horizontal']) .heading {
    writing-mode: vertical-lr;
  }
  :host([data-orientation='horizontal']:dir(rtl)) .heading {
    writing-mode: vertical-rl;
  }
  :host([data-orientation='horizontal']) .panel {
    display: block;
    inline-size: 0;
    min-inline-size: 0;
    interpolate-size: allow-keywords;
    visibility: visible;
    overflow: clip;
    transition: inline-size var(--war-accordion-duration, 0ms);
  }
  :host([data-orientation='horizontal'][expanded]) .panel {
    inline-size: auto;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-orientation='horizontal']) .panel,
    :host([data-writing-mode-aware]) .panel {
      transition: none;
    }
  }
  .footer {
    display: flex;
    gap: var(--war-space-sm);
    margin-block-start: var(--war-space-sm);
    justify-content: var(--war-accordion-footer-justify, flex-start);
  }
  .footer.divider {
    border-block-start: var(--war-border-width) solid var(--war-color-border);
    padding-block-start: var(--war-space-sm);
  }
  .footer[hidden] {
    display: none;
  }
`;
