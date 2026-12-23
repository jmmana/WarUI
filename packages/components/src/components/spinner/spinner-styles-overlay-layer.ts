import { css } from 'lit';

/** overlay layer rules of the spinner component. */
export const SPINNER_OVERLAY_LAYER_STYLES = css`
  :host([data-anchored]),
  :host([data-war-spinner-portal]) {
    display: contents;
  }
  :host([portal]:not([data-wrapped])) {
    display: none;
  }
  .anchored {
    position: fixed;
    inset-block-start: var(--war-spinner-anchor-top, 0px);
    inset-inline-start: var(--war-spinner-anchor-start, 0px);
    transform: var(--war-spinner-anchor-transform, translate(-50%, -50%));
    z-index: var(--war-spinner-layer-z, 1000);
    pointer-events: none;
  }
  .anchored[data-interactive] {
    pointer-events: auto;
  }
  :host([data-layer]) {
    display: contents;
    border-radius: inherit;
  }
  :host([data-layer][data-wrapped]) {
    display: block;
    position: relative;
  }
  .layer {
    position: absolute;
    inset: 0;
    z-index: var(--war-spinner-layer-z, 1);
    container-type: size;
    display: grid;
    place-items: center;
    border-radius: inherit;
    overflow: hidden;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition:
      opacity var(--war-spinner-leave, 150ms) ease,
      visibility 0s linear var(--war-spinner-leave, 150ms);
  }
  @container (max-block-size: 119px) {
    .panel {
      gap: var(--war-space-2xs, 0.25rem);
    }
    .panel[data-card] {
      padding: var(--war-space-xs, 0.375rem);
    }
    .panel .unit {
      --war-spinner-size: 1.5rem;
    }
  }
  .layer[data-compact-overlay] .panel {
    gap: var(--war-space-2xs, 0.25rem);
  }
  .layer[data-compact-overlay] .panel[data-card] {
    padding: var(--war-space-xs, 0.375rem);
  }
  .layer[data-compact-overlay] .panel .unit {
    --war-spinner-size: 1.5rem;
  }
  .layer.fullscreen {
    position: fixed;
    z-index: var(--war-spinner-layer-z, 1000);
    block-size: 100vh;
    block-size: 100dvh;
  }
  .layer.rect {
    position: fixed;
    inset: auto;
    inset-block-start: var(--war-spinner-rect-top, 0);
    inset-inline-start: var(--war-spinner-rect-start, 0);
    inline-size: var(--war-spinner-rect-inline, 0);
    block-size: var(--war-spinner-rect-block, 0);
    border-radius: var(--war-spinner-rect-radius, 0);
  }
  .layer[data-open] {
    opacity: 1;
    visibility: visible;
    transition:
      opacity var(--war-spinner-enter, 200ms) ease,
      visibility 0s;
  }
  .layer[data-open][data-block] {
    pointer-events: auto;
  }
  .layer[data-transition='none'],
  .layer[data-transition='none'] .panel {
    transition: none;
  }
  .panel {
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--war-space-sm);
    max-inline-size: 100%;
    box-sizing: border-box;
    transition: transform var(--war-spinner-leave, 150ms) ease;
  }
  .layer[data-transition='scale'] .panel {
    transform: scale(0.9);
  }
  .layer[data-transition='scale'][data-open] .panel {
    transform: scale(1);
    transition: transform var(--war-spinner-enter, 200ms) ease;
  }
  .panel[data-chip] {
    padding: var(--war-spinner-card-padding, var(--war-space-sm));
    border-radius: var(--war-spinner-card-radius, var(--war-radius-md));
    background: var(--war-color-surface);
  }
  .panel[data-card] {
    max-inline-size: 100%;
    padding: var(--war-spinner-card-padding, var(--war-space-md));
    border-radius: var(--war-spinner-card-radius, var(--war-radius-lg));
    border: var(--war-border-width) solid var(--war-color-border-subtle);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    box-shadow: var(--war-elevation-md, none);
  }
`;
