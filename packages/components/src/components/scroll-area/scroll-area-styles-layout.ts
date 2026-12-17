import { css } from 'lit';

/** Host, viewport, content, and scrollbar positioning styles for WarScrollArea. */
export const scrollAreaLayoutStyles = css`
  :host {
    display: block;
    position: relative;
    min-inline-size: 0;
    min-block-size: var(--war-scroll-min-size, 0);
    --_size: var(--war-scroll-size, var(--war-scrollbar-size, 0.625rem));
    --_hover: var(--war-scroll-hover-size, var(--_size));
    --_thumb: var(
      --war-scroll-thumb-bg,
      var(
        --war-scrollbar-thumb-bg,
        color-mix(in srgb, var(--war-color-on-surface) 55%, transparent)
      )
    );
    --_thumb-hover: var(
      --war-scroll-thumb-hover-bg,
      color-mix(in srgb, var(--war-color-on-surface) 75%, transparent)
    );
  }
  :host([hidden]) {
    display: none;
  }
  :host([data-size='sm']) {
    --_size: var(--war-scroll-size, 0.375rem);
  }
  :host([data-size='lg']) {
    --_size: var(--war-scroll-size, 1.125rem);
  }
  :host([color='primary']) {
    --_thumb: var(--war-scroll-accent, var(--war-color-primary));
    --_thumb-hover: var(--war-scroll-accent, var(--war-color-primary));
  }
  :host([color='accent']) {
    --_thumb: var(--war-scroll-accent, var(--war-color-info));
    --_thumb-hover: var(--war-scroll-accent, var(--war-color-info));
  }
  :host([fill]) {
    flex: 1 1 0;
    block-size: 100%;
  }
  [part~='base'] {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    max-block-size: inherit;
    min-block-size: 0;
  }
  [part~='area'] {
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-block-size: 0;
    max-block-size: inherit;
  }
  [part~='viewport'] {
    flex: 1 1 auto;
    min-block-size: 0;
    max-block-size: inherit;
    padding: var(--war-scroll-padding, 0);
    scrollbar-width: none;
    overflow-anchor: auto;
    /* Scrollable from server HTML; the element refines it once upgraded. */
    overflow: hidden auto;
  }
  :host([orientation='horizontal']) [part~='viewport'] {
    overflow: auto hidden;
  }
  :host([orientation='both']) [part~='viewport'] {
    overflow: auto;
  }
  [part~='viewport']::-webkit-scrollbar {
    display: none;
  }
  [part~='viewport']:focus-visible {
    outline: var(--war-scroll-focus-ring-width, 2px) solid
      var(--war-scroll-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: calc(-1 * var(--war-scroll-focus-ring-width, 2px));
  }
  :host([data-native]) [part~='viewport'] {
    scrollbar-width: auto;
    scrollbar-color: var(--_thumb) var(--war-scroll-track-bg, transparent);
  }
  [part~='content'] {
    display: flow-root;
    position: relative;
    min-inline-size: 100%;
    inline-size: max-content;
  }
  :host([orientation='vertical']) [part~='content'],
  :host(:not([orientation])) [part~='content'] {
    inline-size: auto;
  }
  [part~='spacer'] {
    position: relative;
  }
  [part~='scrollbar'] {
    position: absolute;
    display: flex;
    z-index: 2;
    margin: var(--war-scroll-track-inset, 1px);
    opacity: 1;
    transition:
      opacity var(--war-scroll-fade-duration, 200ms),
      inline-size 120ms,
      block-size 120ms;
    touch-action: none;
    user-select: none;
  }
  [part~='scrollbar-y'] {
    inset-block: 0;
    inset-inline-end: 0;
    flex-direction: column;
    inline-size: var(--_size);
  }
  [part~='scrollbar-x'] {
    inset-inline: 0;
    inset-block-end: 0;
    block-size: var(--_size);
  }
  [part~='scrollbar-y']:hover {
    inline-size: var(--_hover);
  }
  [part~='scrollbar-x']:hover {
    block-size: var(--_hover);
  }
  :host([placement-y='start']) [part~='scrollbar-y'] {
    inset-inline: 0 auto;
  }
  :host([placement-x='top']) [part~='scrollbar-x'] {
    inset-block: 0 auto;
  }
  [part~='scrollbar'][data-hidden] {
    opacity: 0;
  }
  [part~='scrollbar'][hidden] {
    display: none;
  }
`;
