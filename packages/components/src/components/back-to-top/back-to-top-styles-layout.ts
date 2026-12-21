import { css } from 'lit';

/** Layout, shape and surface rules of the back-to-top button. */
export const backToTopStylesLayout = css`
      :host {
        display: inline-block;
        position: fixed;
        --war-back-to-top-fill: var(--war-color-primary);
        --war-back-to-top-text: var(--war-color-on-primary);
        --war-back-to-top-stroke: var(--war-color-primary);
        --war-back-to-top-gap: var(
          --war-back-to-top-edge,
          var(--war-back-to-top-offset, var(--war-space-lg))
        );
        --war-back-to-top-safe-top: env(safe-area-inset-top, 0px);
        --war-back-to-top-safe-bottom: env(safe-area-inset-bottom, 0px);
        --war-back-to-top-safe-inline: max(
          env(safe-area-inset-left, 0px),
          env(safe-area-inset-right, 0px)
        );
        --war-back-to-top-x: calc(
          var(--war-back-to-top-gap) + var(--war-back-to-top-safe-inline)
        );
        --war-back-to-top-y-start: calc(
          var(--war-back-to-top-gap) + var(--war-back-to-top-safe-top)
        );
        --war-back-to-top-y-end: calc(
          var(--war-back-to-top-gap) + var(--war-back-to-top-safe-bottom)
        );
        inset: auto;
        inset-inline-end: var(--war-back-to-top-x);
        inset-block-end: var(--war-back-to-top-y-end);
        z-index: var(
          --war-back-to-top-layer,
          var(--war-back-to-top-z-index, 10)
        );
      }
      :host([theme='dark']) { color-scheme: dark; }
      :host([theme='light']) { color-scheme: light; }
      :host([theme='auto']) { color-scheme: light dark; }
      :host([theme='dark']) {
        --war-back-to-top-background: var(--war-color-neutral-800, oklch(0.24 0 0));
        --war-back-to-top-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
        --war-back-to-top-border: var(--war-color-neutral-500, oklch(0.55 0 0));
        --war-back-to-top-surface: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-on-surface: var(--war-color-neutral-50, oklch(0.98 0 0));
        --war-back-to-top-tooltip-background: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-tooltip-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
      }
      @media (prefers-color-scheme: dark) {
        :host([theme='auto']) {
          --war-back-to-top-background: var(--war-color-neutral-800, oklch(0.24 0 0));
          --war-back-to-top-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
          --war-back-to-top-border: var(--war-color-neutral-500, oklch(0.55 0 0));
        --war-back-to-top-surface: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-on-surface: var(--war-color-neutral-50, oklch(0.98 0 0));
        --war-back-to-top-tooltip-background: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-tooltip-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
        }
      }
      :host([theme='high-contrast']) {
        --war-back-to-top-background: Canvas;
        --war-back-to-top-foreground: CanvasText;
        --war-back-to-top-border: CanvasText;
        --war-back-to-top-surface: Canvas;
        --war-back-to-top-on-surface: CanvasText;
        --war-back-to-top-tooltip-background: Canvas;
        --war-back-to-top-tooltip-foreground: CanvasText;
        --war-back-to-top-shadow: none;
        --war-back-to-top-focus-ring: Highlight;
        --war-border-width: 2px;
      }
      :host([density='compact']) {
        --war-back-to-top-density: compact;
      }
      :host([density='spacious']) {
        --war-back-to-top-density: spacious;
      }
      :host([color-scale='sequential']) {
        --war-back-to-top-fill: color-mix(in oklch, var(--war-back-to-top-palette-primary, var(--war-color-primary)) 84%, var(--war-color-surface));
      }
      :host([color-scale='diverging']) {
        --war-back-to-top-fill: color-mix(in oklch, var(--war-back-to-top-palette-danger, var(--war-color-warning)) 50%, var(--war-back-to-top-palette-accent, var(--war-color-info)));
      }
      :host([color-scale='warm']) {
        --war-back-to-top-fill: var(--war-back-to-top-palette-danger, var(--war-color-danger));
      }
      :host([color-scale='cool']) {
        --war-back-to-top-fill: var(--war-back-to-top-palette-accent, var(--war-color-info));
      }
      :host([data-animate='off']) [part='base'],
      :host([data-animate='off']) .bar,
      :host([data-animate='off']) [part='label'] {
        transition: none;
      }
      :host([data-compact]) [part='label'] {
        display: none;
      }
      [part='state-message'],
      [part='feature-placeholder'] {
        display: inline-block;
        margin-inline-start: var(--war-space-xs, 0.25rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-back-to-top-on-surface, var(--war-color-text));
      }
      [part='retry'] {
        margin-inline-start: var(--war-space-xs, 0.25rem);
        padding: var(--war-space-2xs, 0.125rem) var(--war-space-xs, 0.5rem);
        border: var(--war-border-width, 1px) solid var(--war-back-to-top-border, currentColor);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-back-to-top-surface, var(--war-color-surface));
        color: var(--war-back-to-top-on-surface, var(--war-color-text));
        cursor: pointer;
      }

      :host([data-direction='rtl']) {
        direction: rtl;
        inset-inline-start: var(--war-back-to-top-x);
        inset-inline-end: auto;
      }
      :host([data-direction='ltr']) {
        direction: ltr;
      }
      :host([data-exporting]) {
        display: none !important;
      }
      :host([data-touch-targets='off']) [part='base'] {
        min-inline-size: var(--war-back-to-top-box);
        min-block-size: var(--war-back-to-top-box);
      }
      :host([data-safe-area='off']) {
        --war-back-to-top-safe-top: 0px;
        --war-back-to-top-safe-bottom: 0px;
        --war-back-to-top-safe-inline: 0px;
      }
      :host([mode='inline']) {
        position: relative;
        inset: auto !important;
        z-index: auto;
        margin: 0 !important;
        translate: none;
      }
      :host([data-position='bottom-start']) {
        inset-inline: var(--war-back-to-top-x) auto;
      }
      :host([data-position='top-end']) {
        inset-block: var(--war-back-to-top-y-start) auto;
      }
      :host([data-position='top-start']) {
        inset-inline: var(--war-back-to-top-x) auto;
        inset-block: var(--war-back-to-top-y-start) auto;
      }
      :host([data-position='bottom']),
      :host([data-position='top']) {
        inset-inline: var(--war-back-to-top-safe-inline);
        margin-inline: auto;
        inline-size: fit-content;
      }
      :host([data-position='top']) {
        inset-block: var(--war-back-to-top-y-start) auto;
      }
      :host([data-position='start']),
      :host([data-position='end']) {
        inset-block: var(--war-back-to-top-safe-top)
          var(--war-back-to-top-safe-bottom);
        margin-block: auto;
        block-size: fit-content;
      }
      :host([data-position='start']) {
        inset-inline: var(--war-back-to-top-x) auto;
      }
      :host([data-position='end']) {
        inset-inline: auto var(--war-back-to-top-x);
      }
      :host([data-lift]) [part='base'] {
        inset-block-start: calc(-1 * var(--war-back-to-top-lift, 0px));
      }
      :host([data-size='xs']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 0.75);
      }
      :host([data-size='sm']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 0.875);
      }
      :host([data-size='lg']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 1.25);
      }
      :host([data-size='xl']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 1.5);
      }
      :host([density='compact']) [part='base'] {
        padding: var(--war-back-to-top-padding, 0.25rem);
      }
      :host([density='spacious']) [part='base'] {
        padding: var(--war-back-to-top-padding, 0.5rem);
      }
`;
