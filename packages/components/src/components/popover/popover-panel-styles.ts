import { css } from 'lit';

export const popoverPanelStyles = css`
  :host {
    display: inline-block;
  }
  :host([hidden]) {
    display: none;
  }
  [part='panel'] {
    --_bg: var(--war-popover-background, var(--war-color-surface));
    --_fg: var(--war-popover-color, var(--war-color-on-surface));
    --_border: var(--war-popover-border-color, var(--war-color-border));
    --_pad: var(--war-popover-padding, var(--war-space-sm));
    position: fixed;
    inset: auto;
    margin: 0;
    z-index: var(--war-popover-z-index, var(--war-z-tooltip, 1000));
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    inline-size: var(--war-popover-width, max-content);
    max-inline-size: min(
      var(--war-popover-max-width, 22rem),
      calc(100vw - 1rem)
    );
    max-block-size: var(--war-popover-max-height, calc(100vh - 1rem));
    overflow: visible;
    padding: 0;
    background: var(--_bg);
    color: var(--_fg);
    border: var(--war-popover-border-width, 1px) solid var(--_border);
    border-radius: var(--war-popover-radius, var(--war-radius-md));
    box-shadow: var(
      --war-popover-shadow,
      0 0.25rem 1rem color-mix(in srgb, CanvasText 18%, transparent)
    );
    font-family: var(--war-popover-font-family, var(--war-font-family));
    font-size: calc(
      var(--war-popover-font-size, var(--war-font-size-md, 1rem)) *
        var(--war-popover-font-scale, 1)
    );
    text-align: start;
    opacity: 1;
    transition:
      opacity var(--_duration, 150ms) var(--war-easing-enter, ease),
      transform var(--_duration, 150ms) var(--war-easing-enter, ease);
  }
  [part='panel'][hidden] {
    display: none;
  }
  [part='panel'][data-state='opening'],
  [part='panel'][data-state='closing'] {
    opacity: 0;
  }
  [data-transition='scale']:is([data-state='opening'], [data-state='closing']) {
    transform: scale(0.95);
  }
  [data-transition='slide']:is([data-state='opening'], [data-state='closing']) {
    transform: translateY(0.5rem);
  }
  [part='panel'][data-state='closing'] {
    transition-timing-function: var(--war-easing-exit, ease);
  }
  [data-transition='none'] {
    transition: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) [part='panel'] {
      transition: none;
      transform: none;
    }
  }
  :host([motion='reduce']) [part='panel'] {
    transition: none;
    transform: none;
  }

  [part='header'],
  [part='footer'],
  [part='body'] {
    padding: var(--_pad);
  }
  [part='header'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
    font-weight: var(--war-font-weight-semibold, 600);
    border-block-end: 1px solid var(--_border);
  }
  [part='header'][data-movable] {
    cursor: move;
    touch-action: none;
  }
  [part='heading'] {
    flex: 1;
  }
  [part='body'] {
    overflow: auto;
    min-block-size: 0;
    scrollbar-width: var(--war-popover-scrollbar-width, auto);
    scrollbar-color: var(--war-popover-scrollbar-color, auto);
    line-height: var(--war-popover-line-height, var(--war-line-height-normal));
  }
  [data-fade] [part='body'] {
    mask-image: linear-gradient(
      to bottom,
      transparent,
      CanvasText 1rem,
      CanvasText calc(100% - 1rem),
      transparent
    );
  }
  [part='footer'] {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--war-space-xs);
    border-block-start: 1px solid var(--_border);
  }
  [part~='empty-region'] {
    display: none;
  }
`;
