import { css } from 'lit';

export const alertStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    --alert-bg: var(--alert-soft);
    --alert-fg: var(--alert-on-soft);
    --alert-line: var(--alert-tone);
    --alert-pad: var(--war-space-md);
    --alert-font: var(--war-font-size-md);
    --alert-icon: 1.375rem;
    --alert-elevation: none;
    --alert-bg-final: var(--alert-bg);
    --alert-fg-final: var(--alert-fg);
    --alert-tint: var(--alert-tone);

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-sm);
    padding: var(--alert-pad);
    position: relative;
    isolation: isolate;
    background: var(--alert-bg-final);
    color: var(--alert-fg-final);
    border: var(--war-border-width) solid var(--alert-line);
    border-radius: var(--war-radius-md);
    box-shadow: var(--war-alert-shadow, var(--alert-elevation));
    font-size: var(--alert-font);
  }
  [part='base'][data-appearance='filled'] {
    --alert-bg: var(--alert-tone);
    --alert-fg: var(--alert-on-tone);
    --alert-tint: var(--alert-on-tone);
  }
  [part='base'][data-appearance='outlined'] {
    --alert-bg: var(--war-color-surface);
    --alert-fg: var(--war-color-on-surface);
  }
  [part='base'][data-density='compact'] {
    --alert-pad: var(--war-space-xs);
    --alert-font: var(--war-font-size-sm);
    --alert-icon: 1rem;
  }
  [part='base'][data-density='spacious'] {
    --alert-pad: var(--war-space-lg);
    --alert-font: var(--war-font-size-lg);
    --alert-icon: 1.75rem;
  }
  [part='base'][data-elevation='1'] {
    --alert-elevation: var(--war-elevation-sm);
  }
  [part='base'][data-elevation='2'] {
    --alert-elevation: var(--war-elevation-md);
  }
  [part='base'][data-shadow='false'] {
    box-shadow: none;
  }

  [part='base'][data-inverse] {
    --alert-bg-final: var(--alert-fg);
    --alert-fg-final: var(--alert-bg);
    --alert-tint: var(--alert-bg);
  }
  [part='base'][data-surface='gradient'] {
    background-image: linear-gradient(
      110deg,
      var(--alert-bg-final),
      color-mix(in srgb, var(--alert-bg-final), var(--alert-tint) 5%)
    );
  }

  /* The original luminance of each semantic color remains distinguishable. */
  [part='base'][data-monochrome],
  [part='indicator'][data-monochrome] {
    filter: grayscale(1);
  }

  [part='message'] {
    display: flex;
    align-items: flex-start;
    gap: var(--war-space-sm);
    flex: 1 1 min(100%, 16rem);
    min-inline-size: 0;
  }
  [part='content'] {
    overflow-wrap: anywhere;
    min-inline-size: 0;
  }

  [part='icon'] {
    display: inline-grid;
    place-items: center;
    flex: none;
    inline-size: var(--alert-icon);
    block-size: var(--alert-icon);
    font-size: var(--alert-icon);
    line-height: 1;
    margin-block-start: 0.1em;
  }
  [part='icon'][data-hidden] {
    visibility: hidden;
  }
  svg,
  ::slotted([slot='icon']) {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: contain;
  }

  [part='actions'] {
    display: contents;
  }
  ::slotted([slot='actions']),
  [part='close'] {
    min-block-size: 44px;
  }
  [part='close'] {
    display: grid;
    place-items: center;
    min-inline-size: 44px;
    border: 1px solid transparent;
    border-radius: var(--war-radius-sm);
    background: transparent;
    color: inherit;
    cursor: pointer;
    font: inherit;
  }
  [part='close'] svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  [part='close']:focus-visible {
    outline-color: currentColor;
  }

  [part='accent'] {
    position: absolute;
    pointer-events: none;
    background: var(--alert-tone);
    --accent-width: var(--war-alert-accent-width, var(--war-space-2xs, 4px));
  }
  [data-appearance='filled'] [part='accent'] {
    outline: 1px solid var(--alert-on-tone);
  }
  [part='accent'][data-position='start'],
  [part='accent'][data-position='end'] {
    inset-block: var(--war-radius-md);
    inline-size: var(--accent-width);
  }
  [part='accent'][data-position='start'] {
    inset-inline-start: 0;
  }
  [part='accent'][data-position='end'] {
    inset-inline-end: 0;
  }
  [part='accent'][data-position='top'],
  [part='accent'][data-position='bottom'] {
    inset-inline: var(--war-radius-md);
    block-size: var(--accent-width);
  }
  [part='accent'][data-position='top'] {
    inset-block-start: 0;
  }
  [part='accent'][data-position='bottom'] {
    inset-block-end: 0;
  }

  [part='indicator'] {
    display: inline-block;
    box-sizing: border-box;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border: 1px solid currentColor;
    border-radius: 50%;
    color: var(--alert-tone);
    background: currentColor;
  }
  .sr-only,
  [part='base'][data-inactive] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-contrast: more), (forced-colors: active) {
    [part='base'][data-surface='gradient'] {
      background-image: none;
    }
    [part='base'] {
      box-shadow: none;
    }
  }
  @media (forced-colors: active) {
    [part='accent'],
    [part='indicator'] {
      forced-color-adjust: none;
      background: CanvasText;
      border-color: CanvasText;
    }
    [part='close'] {
      border-color: ButtonText;
    }
  }

  [part='content'] {
    display: flex;
    gap: var(--war-space-sm, 0.5rem);
  }
  [part='content'][data-media-position='top'] {
    flex-direction: column;
  }
  [part='content'][data-media-position='bottom'] {
    flex-direction: column-reverse;
  }
  [part='content'][data-media-position='end'] {
    flex-direction: row-reverse;
  }
  [part='media'] {
    max-inline-size: 6rem;
    max-block-size: 6rem;
    object-fit: cover;
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  [part='text'] {
    display: block;
    min-inline-size: 0;
    flex: 1;
  }
  [part='title'],
  [part='description'] {
    display: block;
  }
  [part='content'][data-single-line] [part='text'] {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  [part='content'][data-single-line] [part='title'],
  [part='content'][data-single-line] [part='description'] {
    display: inline;
  }
  [part='body'][data-clamped] {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--alert-lines, 2);
    line-clamp: var(--alert-lines, 2);
    overflow: hidden;
  }
  [part='expand'],
  [part='details'] {
    display: block;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  [part='meta'] {
    display: block;
    font-size: 0.875em;
    opacity: 0.8;
  }
  [part='messages'] {
    margin: 0;
    padding-inline-start: 1.25em;
  }
  [part='content'][data-code] [part='description'],
  ::slotted(code),
  ::slotted(kbd) {
    font-family: var(--war-font-mono, ui-monospace, monospace);
    font-size: 0.9em;
  }
  ::slotted(kbd) {
    padding: 0 0.35em;
    border: 1px solid currentColor;
    border-radius: 0.25em;
  }
  [part='skeleton'] {
    display: block;
    min-block-size: 2.5em;
  }
  [part='skeleton'] i {
    display: block;
    block-size: 0.75em;
    margin-block: 0.4em;
    border-radius: 0.25em;
    background: color-mix(in srgb, currentColor 20%, transparent);
    animation: war-alert-pulse 1.2s ease-in-out infinite;
  }
  [part='skeleton'] i:last-child {
    inline-size: 60%;
  }
  @keyframes war-alert-pulse {
    50% {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='skeleton'] i {
      animation: none;
    }
  }
  [part='secondary'][data-collapsed] {
    display: none;
  }
  @media (min-width: 40rem) {
    [part='secondary'][data-priority='auto'] {
      display: block;
    }
    [part='details'][aria-expanded] {
      /* the toggle stays available on every width for the primary priority */
    }
  }

  [part='base'] {
    position: relative;
  }
  [part='base'][data-state='exiting'] {
    opacity: 0;
    transition: opacity var(--alert-transition, 150ms);
  }
  [part='progress'] {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 4px;
    background: var(--alert-tone);
    transform-origin: left center;
    animation: war-alert-progress var(--alert-duration, 5s) linear forwards;
  }
  [part='progress'][data-type='thin'] {
    block-size: 2px;
  }
  [part='progress'][data-paused] {
    animation-play-state: paused;
  }
  :host(:dir(rtl)) [part='progress'] {
    transform-origin: right center;
  }
  @keyframes war-alert-progress {
    from {
      transform: scaleX(1);
    }
    to {
      transform: scaleX(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='base'][data-state='exiting'] {
      transition: none;
    }
  }
`;

/** Actions, tokens, accessibility, motion, direction and print. */
export const alertFeatureStyles = css`
  [part='base'] {
    background: var(--war-alert-background, var(--alert-bg-final));
    color: var(--war-alert-foreground, var(--alert-fg-final));
    border-color: var(--war-alert-border-color, var(--alert-line));
    border-width: var(--war-alert-border-width, var(--war-border-width));
    border-radius: var(--war-alert-radius, var(--war-radius-md));
    padding: var(--war-alert-padding, var(--alert-pad));
    gap: var(--war-alert-gap, var(--war-space-sm));
    font-size: var(--war-alert-font-size, var(--alert-font));
    transition: opacity var(--war-alert-duration, 150ms)
      var(--war-alert-easing, ease);
  }
  [part='base'][data-state='exiting'],
  [part='base'][data-state='entering'] {
    opacity: 0;
  }
  [part='icon'] {
    color: var(--war-alert-icon-color, inherit);
    --alert-icon: var(--war-alert-icon-size, inherit);
  }
  :host([color-scheme='light']) {
    color-scheme: light;
  }
  :host([color-scheme='dark']) {
    color-scheme: dark;
  }
  :host([color-scheme='system']) {
    color-scheme: light dark;
  }
  :host([high-contrast]) [part='base'] {
    background: Canvas;
    color: CanvasText;
    border-color: CanvasText;
    border-width: 2px;
  }
  [part='action-list'],
  [part='action-group'],
  [part='confirm'],
  [part='form'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
  }
  [part='action-list'],
  [part='confirm'],
  [part='form'] {
    flex-basis: 100%;
  }
  [part='action-group'] + [part='action-group'] {
    border-inline-start: var(--war-border-width) solid currentColor;
    padding-inline-start: var(--war-space-xs);
  }
  :host([align='center']) [part='base'],
  :host([align='center']) [part='action-list'] {
    justify-content: center;
    text-align: center;
  }
  :host([align='end']) [part='base'],
  :host([align='end']) [part='action-list'] {
    justify-content: end;
    text-align: end;
  }
  :host([content-align='end']) [part='action-list'] {
    justify-content: end;
  }
  :host([content-align='center']) [part='action-list'] {
    justify-content: center;
  }
  :is([part~='action'], [part='more'], [part='submit']) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs);
    min-block-size: var(--war-alert-touch-target, 24px);
    min-inline-size: var(--war-alert-touch-target, 24px);
    padding-inline: var(--war-space-sm);
    border: var(--war-border-width) solid currentColor;
    border-radius: var(--war-radius-sm);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part~='action'][data-kind='primary'] {
    background: var(--alert-tone);
    color: var(--alert-on-tone);
    font-weight: 600;
  }
  [part~='action-link'] {
    border-color: transparent;
    text-decoration: underline;
  }
  [part~='action'][data-kind='destructive'] {
    border-width: 2px;
    border-style: double;
  }
  [part~='action'][data-kind='undo'] {
    border-style: dashed;
  }
  [part~='action']:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  [part='close'] {
    min-block-size: var(--war-alert-touch-target, 44px);
    min-inline-size: var(--war-alert-touch-target, 44px);
  }
  [part='spinner'] {
    inline-size: 0.8em;
    block-size: 0.8em;
    border: 2px solid currentColor;
    border-block-start-color: transparent;
    border-radius: 50%;
    animation: war-alert-spin 0.8s linear infinite;
  }
  @keyframes war-alert-spin {
    to {
      rotate: 1turn;
    }
  }
  [part='text'] {
    unicode-bidi: isolate;
  }
  ::slotted(*) {
    unicode-bidi: isolate;
  }
  :host(:dir(rtl)) [data-directional] {
    scale: -1 1;
  }
  [part='virtual'] {
    max-block-size: 8rem;
    overflow: auto;
  }
  @media (forced-colors: active) {
    [part='base'],
    [part~='action'] {
      border-color: CanvasText;
    }
    :is([part~='action'], [part='close']):focus-visible {
      outline: 2px solid Highlight;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([respect-reduced-motion='false'])) * {
      animation: none !important;
      translate: none !important;
    }
    :host(:not([respect-reduced-motion='false'])) [part='progress'] {
      display: none;
    }
  }
  :host([test-mode]) * {
    animation: none !important;
    transition: none !important;
  }
  @media print {
    [part='base'] {
      background: var(--war-alert-print-background, Canvas);
      color: var(--war-alert-print-foreground, CanvasText);
      border-color: CanvasText;
      box-shadow: none;
    }
    [part='action-list'],
    [part='close'],
    [part='progress'] {
      display: none;
    }
  }
`;
