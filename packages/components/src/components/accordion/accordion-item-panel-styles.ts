import { css } from 'lit';

/** Styles of the accordion item panel and its animation. */
export const accordionItemPanelStyles = css`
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
