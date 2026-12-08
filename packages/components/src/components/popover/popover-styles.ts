import { css } from 'lit';

export const popoverStyles = css`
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
      opacity var(--_duration, 150ms) ease,
      transform var(--_duration, 150ms) ease;
  }
  [part='panel'][hidden] {
    display: none;
  }
  [part='panel'][data-state='opening'],
  [part='panel'][data-state='closing'] {
    opacity: 0;
  }
  [data-transition='scale']:is([data-state='opening'], [data-state='closing']) {
    transform: scale(0.9);
  }
  [data-transition='slide']:is([data-state='opening'], [data-state='closing']) {
    transform: translateY(0.5rem);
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
  button {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--_border);
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-2xs, 0.125rem) var(--war-space-sm);
    min-block-size: var(--war-popover-target-size, 1.75rem);
    min-inline-size: var(--war-popover-target-size, 1.75rem);
    cursor: pointer;
  }
  button:disabled {
    cursor: default;
    color: var(--war-color-on-disabled);
  }
  [data-severity-action='primary'] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [data-severity-action='danger'] {
    border-color: var(--war-color-danger);
    color: var(--war-color-danger);
  }
  [role='menu'],
  [role='listbox'] {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  [part='item'] {
    display: block;
    inline-size: 100%;
    text-align: start;
    border: 0;
  }
  [part='item'][aria-selected='true'],
  [part='item']:hover:not(:disabled) {
    background: var(--war-color-surface-subtle);
  }
  [part='avatar'] {
    inline-size: 2rem;
    block-size: 2rem;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--war-color-surface-subtle);
    overflow: hidden;
  }
  [part='avatar'] img {
    inline-size: 100%;
  }
  [part='badge'] {
    border-radius: 99px;
    padding-inline: var(--war-space-xs);
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
    font-size: var(--war-font-size-xs);
  }
  [part='media'] {
    display: block;
    max-inline-size: 100%;
  }
  [part='error'] {
    color: var(--war-color-danger);
  }

  [part='arrow'] {
    position: absolute;
    inline-size: var(--_arrow, 0.6rem);
    block-size: var(--_arrow, 0.6rem);
    background: var(--_bg);
    border: var(--war-popover-border-width, 1px) solid var(--_border);
    transform: rotate(45deg);
    clip-path: polygon(0 0, 100% 0, 0 100%);
    pointer-events: none;
  }
  [data-placement^='top'] [part='arrow'] {
    bottom: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(225deg);
  }
  [data-placement^='bottom'] [part='arrow'] {
    top: calc(var(--_arrow, 0.6rem) / -2);
  }
  [data-placement^='left'] [part='arrow'] {
    right: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(135deg);
  }
  [data-placement^='right'] [part='arrow'] {
    left: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(315deg);
  }
  [data-arrow-style='round'] [part='arrow'] {
    border-start-start-radius: 40%;
  }
  [data-arrow-style='bar'] [part='arrow'] {
    clip-path: none;
    block-size: 0.25rem;
    background: var(--war-color-primary);
    border: 0;
    transform: none;
  }
  [data-arrow-style='dot'] [part='arrow'] {
    clip-path: none;
    border-radius: 50%;
    background: var(--war-color-primary);
  }

  [data-elevation='flat'] {
    box-shadow: none;
  }
  [data-elevation='raised'] {
    box-shadow: 0 0.75rem 2rem color-mix(in srgb, CanvasText 28%, transparent);
  }
  [data-elevation='outline'] {
    box-shadow: none;
    border-width: 2px;
  }
  [data-severity='info'] {
    --_border: var(--war-color-info);
  }
  [data-severity='success'] {
    --_border: var(--war-color-success);
  }
  [data-severity='warning'] {
    --_border: var(--war-color-warning);
  }
  [data-severity='danger'] {
    --_border: var(--war-color-danger);
  }
  [data-severity] {
    border-inline-start-width: 0.3rem;
  }
  [data-tone='inverted'],
  [data-variant='tooltip'] {
    --_bg: var(--war-popover-background, var(--war-color-on-surface));
    --_fg: var(--war-popover-color, var(--war-color-surface));
  }
  [data-variant='tooltip'] {
    --_pad: var(--war-space-2xs) var(--war-space-xs);
    max-inline-size: 16rem;
    font-size: var(--war-font-size-sm);
  }
  [data-variant='hovercard'] {
    --war-popover-width: 18rem;
  }
  [data-variant='menu'] {
    --_pad: var(--war-space-2xs);
    min-inline-size: 10rem;
  }
  [data-size='sm'] {
    max-inline-size: 14rem;
  }
  [data-size='lg'] {
    --war-popover-width: 32rem;
    max-inline-size: min(32rem, calc(100vw - 1rem));
  }
  [data-density='compact'] {
    --_pad: var(--war-space-2xs, 0.25rem);
    font-size: var(--war-font-size-sm);
  }
  [data-density='spacious'] {
    --_pad: var(--war-space-md);
  }
  [data-shape='square'] {
    border-radius: 0;
  }
  [data-shape='pill'] {
    border-radius: 2rem;
  }
  [data-shape='bubble'] {
    border-radius: 1.25rem 1.25rem 1.25rem 0.125rem;
  }
  [data-shape='ticket'] {
    border-style: dashed;
  }
  :host([theme='high-contrast']) [part='panel'] {
    --_bg: Canvas;
    --_fg: CanvasText;
    --_border: CanvasText;
    border-width: 2px;
    box-shadow: none;
  }
  :host([theme='high-contrast']) :focus-visible {
    outline: 3px solid Highlight;
  }
  :host([theme='dark']) [part='panel'] {
    color-scheme: dark;
  }
  @media (forced-colors: active) {
    [part='panel'],
    button {
      border-color: CanvasText;
    }
    [part='item'][aria-selected='true'] {
      outline: 2px solid Highlight;
    }
  }
  [data-presentation='sheet'] {
    inset: auto 0 0 0 !important;
    inline-size: 100%;
    max-inline-size: 100%;
    max-block-size: 70vh;
    border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
  }
  [data-presentation='sheet'] [part='arrow'] {
    display: none;
  }
  [data-writing='vertical'] [part='body'] {
    writing-mode: vertical-rl;
    max-block-size: 12rem;
  }
  [part='backdrop'] {
    position: fixed;
    inset: 0;
    z-index: calc(var(--war-popover-z-index, var(--war-z-tooltip, 1000)) - 1);
    background: var(
      --war-popover-backdrop,
      color-mix(in srgb, CanvasText 35%, transparent)
    );
  }
  [part='spotlight'] {
    position: fixed;
    z-index: calc(var(--war-popover-z-index, var(--war-z-tooltip, 1000)) - 1);
    border-radius: var(--war-radius-sm);
    pointer-events: none;
    box-shadow: 0 0 0 100vmax color-mix(in srgb, CanvasText 45%, transparent);
  }
  [part='live'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media print {
    :host([print-mode='note']) [part='panel'] {
      display: flex !important;
      position: static !important;
      box-shadow: none;
      transition: none;
    }
    :host([print-mode='hidden']) [part='panel'] {
      display: none !important;
    }
  }
  :host([inline]) [part='panel'] {
    position: static;
    opacity: 1;
  }
`;
