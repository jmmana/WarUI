import { css } from 'lit';

/** Styles of the placement features: position, layering, safe areas, scroll states, print. */
export const placementStyles = css`
  :host([data-position]) {
    --war-fab-safe-top: var(
      --war-safe-area-inset-top,
      env(safe-area-inset-top, 0px)
    );
    --war-fab-safe-bottom: var(
      --war-safe-area-inset-bottom,
      env(safe-area-inset-bottom, 0px)
    );
    --war-fab-safe-inline: max(
      var(--war-safe-area-inset-left, env(safe-area-inset-left, 0px)),
      var(--war-safe-area-inset-right, env(safe-area-inset-right, 0px))
    );
    --war-fab-x: var(--war-fab-place-x, var(--war-fab-offset-x, 16px));
    --war-fab-y: var(--war-fab-place-y, var(--war-fab-offset-y, 16px));
    position: fixed;
    z-index: var(--war-fab-layer, var(--war-z-fab, 900));
    inset: auto;
    translate: 0 calc(var(--war-fab-stack, 0px) * -1);
    transition:
      translate var(--war-duration-fast, 150ms) ease,
      transform var(--war-duration-normal, 200ms) ease,
      opacity var(--war-duration-normal, 200ms) ease,
      visibility 0s;
  }
  :host([data-position][data-no-safe-area]) {
    --war-fab-safe-top: 0px;
    --war-fab-safe-bottom: 0px;
    --war-fab-safe-inline: 0px;
  }
  :host([data-position][data-anchored]) {
    position: absolute;
  }
  :host([data-position][open][data-layer]),
  :host([data-position][data-layer]) {
    z-index: var(--war-fab-layer);
  }
  :host([data-position^='bottom']) {
    inset-block-end: calc(
      var(--war-fab-y) + var(--war-fab-safe-bottom) +
        max(var(--war-fab-avoid, 0px), var(--war-fab-keyboard, 0px))
    );
  }
  :host([data-position^='top']) {
    inset-block-start: calc(var(--war-fab-y) + var(--war-fab-safe-top));
    translate: 0 var(--war-fab-stack, 0px);
  }
  :host([data-position='bottom-start']),
  :host([data-position='top-start']),
  :host([data-position='start']) {
    inset-inline-start: calc(var(--war-fab-x) + var(--war-fab-safe-inline));
  }
  :host([data-position='bottom-end']),
  :host([data-position='top-end']),
  :host([data-position='end']) {
    inset-inline-end: calc(var(--war-fab-x) + var(--war-fab-safe-inline));
  }
  :host([data-position='bottom']),
  :host([data-position='top']) {
    inset-inline: 0;
    margin-inline: auto;
    inline-size: max-content;
  }
  :host([data-position='start']),
  :host([data-position='end']) {
    inset-block: 0;
    margin-block: auto;
    block-size: fit-content;
  }
  :host([data-dragged][data-position]) {
    inset: auto;
    margin: 0;
    inline-size: auto;
    block-size: auto;
    left: var(--war-fab-drag-x);
    top: var(--war-fab-drag-y);
    translate: none;
    transition: none;
  }
  :host([movable]) [part='base'] {
    cursor: grab;
    touch-action: none;
  }
  :host([data-scroll-hidden]) {
    transform: translateY(calc(100% + 48px));
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition:
      transform var(--war-duration-normal, 200ms) ease,
      opacity var(--war-duration-normal, 200ms) ease,
      visibility 0s var(--war-duration-normal, 200ms);
  }
  :host([data-scroll-hidden][data-position^='top']) {
    transform: translateY(calc(-100% - 48px));
  }
  :host([data-hidden]) {
    display: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-position]),
    :host([data-scroll-hidden]) {
      transition: none;
    }
  }
  @media print {
    :host([data-print-hidden]) {
      display: none !important;
    }
  }
  :host([data-embedded]) {
    display: none;
  }
`;
