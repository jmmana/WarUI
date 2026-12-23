import { css } from 'lit';

export const popoverVariantStyles = css`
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
