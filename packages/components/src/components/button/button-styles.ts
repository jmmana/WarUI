import { css, type CSSResult } from 'lit';

export const buttonStyles: CSSResult = css`
  :host {
    display: inline-block;
    flex-shrink: 0;
    --war-button-fill: var(--war-color-primary);
    --war-button-text: var(--war-color-on-primary);
    --war-button-stroke: var(--war-color-primary);
    --war-button-hover-opacity: 0.08;
    --war-button-active-opacity: 0.14;
    --war-button-shadow-0: none;
    --war-button-shadow-1:
      0 1px 3px color-mix(in srgb, var(--war-color-on-surface) 18%, transparent),
      0 1px 2px color-mix(in srgb, var(--war-color-on-surface) 12%, transparent);
    --war-button-shadow-2:
      0 4px 10px
        color-mix(in srgb, var(--war-color-on-surface) 18%, transparent),
      0 2px 4px color-mix(in srgb, var(--war-color-on-surface) 12%, transparent);
    --war-button-shadow-3:
      0 8px 18px
        color-mix(in srgb, var(--war-color-on-surface) 22%, transparent),
      0 4px 6px color-mix(in srgb, var(--war-color-on-surface) 14%, transparent);
  }

  :host([full-width]),
  :host([block]),
  :host([data-full-width]) {
    display: block;
    inline-size: 100%;
    max-inline-size: var(--war-button-max-width, 100%);
  }

  :host([fluid]:not([data-shape='circle'])),
  :host([data-fluid]:not([data-shape='circle'])) {
    flex: 1 1 0;
    min-inline-size: var(--war-button-min-width, 0px);
    max-inline-size: var(--war-button-max-width, 100%);
    justify-self: stretch;
    align-self: stretch;
  }

  :host([data-self-align='stretch']:not([data-shape='circle'])) {
    place-self: stretch;
  }

  :host([data-self-align='start']:not([data-shape='circle'])) {
    place-self: start;
  }

  :host([data-self-align='center']:not([data-shape='circle'])) {
    place-self: center;
  }

  :host([data-self-align='end']:not([data-shape='circle'])) {
    place-self: end;
  }

  :host([data-shape='circle']) {
    display: inline-block;
    inline-size: auto;
    flex-shrink: 0;
    place-self: center;
  }

  [part='base'] {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-button-gap, var(--war-space-xs));
    max-inline-size: 100%;
    min-inline-size: max(24px, var(--war-button-min-width, 0px));
    min-block-size: max(
      24px,
      var(--war-button-min-height, var(--war-control-block-size))
    );
    padding-inline: var(
      --war-button-padding-inline,
      var(--war-control-padding-inline)
    );
    padding-block: var(--war-button-padding-block, var(--war-space-2xs));
    border: var(--war-button-border-width, var(--war-border-width)) solid
      var(--war-button-border, var(--_btn-border, var(--war-button-stroke)));
    border-radius: var(--war-button-radius, var(--war-radius-md));
    background-color: var(
      --war-button-background,
      var(--_btn-bg, var(--war-button-fill))
    );
    background-image: var(
      --war-button-background-image,
      var(--_btn-bg-image, none)
    );
    color: var(--war-button-foreground, var(--_btn-fg, var(--war-button-text)));
    box-shadow: var(--war-button-shadow, var(--_btn-shadow, none));
    font-family: var(--war-button-font-family, inherit);
    font-size: var(--war-button-font-size, inherit);
    font-weight: var(--war-button-font-weight, var(--war-font-weight-semibold));
    line-height: inherit;
    text-decoration: none;
    cursor: pointer;
    transition:
      background-color
        var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
        var(
          --war-button-transition-easing,
          var(--war-easing-standard, ease-in-out)
        ),
      border-color
        var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
        var(
          --war-button-transition-easing,
          var(--war-easing-standard, ease-in-out)
        ),
      color
        var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
        var(
          --war-button-transition-easing,
          var(--war-easing-standard, ease-in-out)
        ),
      box-shadow
        var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
        var(
          --war-button-transition-easing,
          var(--war-easing-standard, ease-in-out)
        ),
      filter
        var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
        var(
          --war-button-transition-easing,
          var(--war-easing-standard, ease-in-out)
        );
  }

  [part='base']::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    opacity: 0;
    pointer-events: none;
    transition: opacity
      var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
      var(
        --war-button-transition-easing,
        var(--war-easing-standard, ease-in-out)
      );
  }

  [part='base']:focus-visible,
  [part='base'][data-forced-state='focus'] {
    outline: var(--war-button-focus-ring-width, var(--war-focus-width)) solid
      var(--war-button-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: var(--war-button-focus-ring-offset, 2px);
  }

  [part='start'],
  [part='end'] {
    display: contents;
  }

  /* An icon that is still loading keeps its final size, so nothing shifts. */
  [part='icon'][data-icon-pending] {
    inline-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    block-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    display: inline-block;
    flex-shrink: 0;
  }

  [part='intent-icon'] {
    inline-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    block-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    font-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    line-height: 1;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  [part='start'] ::slotted(*),
  [part='end'] ::slotted(*) {
    inline-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    block-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    font-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    line-height: 1;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  [part='label'][data-isolate],
  [part='badge'] {
    unicode-bidi: isolate;
  }
  [part='label'] {
    min-inline-size: var(--war-button-label-min-size, 0);
    overflow: var(--war-button-label-overflow, visible);
    text-overflow: var(--war-button-label-text-overflow, clip);
    white-space: var(--war-button-label-white-space, normal);
    overflow-wrap: anywhere;
  }

  [part='label'][data-stable-candidates] {
    display: inline-grid;
    align-items: center;
  }

  [part='label'][data-stable-candidates] [part='label-slot'] {
    grid-area: 1 / 1;
    min-inline-size: 0;
    overflow: inherit;
    text-overflow: inherit;
    white-space: inherit;
  }

  [part='label-candidate'] {
    grid-area: 1 / 1;
    visibility: hidden;
    block-size: 0;
    overflow: hidden;
    white-space: nowrap;
    pointer-events: none;
  }

  :host([icon-only]) [part='base'] {
    min-inline-size: max(
      24px,
      var(--war-button-min-height, var(--war-control-block-size))
    );
    padding-inline: var(--war-space-xs);
  }

  :host([full-width]) [part='base'],
  :host([block]) [part='base'],
  :host([data-full-width]) [part='base'] {
    inline-size: 100%;
  }

  :host([fluid]:not([data-shape='circle'])) [part='base'],
  :host([data-fluid]:not([data-shape='circle'])) [part='base'] {
    inline-size: 100%;
    block-size: 100%;
    min-inline-size: var(--war-button-min-width, 0px);
  }

  /* Size scale (xs..xl) */
  [part='base'][data-size='xs'] {
    --_btn-size-height: 1.75rem;
    --_btn-size-padding-inline: 0.5rem;
    --_btn-size-font-size: 0.75rem;
    --_btn-size-icon-size: 0.875rem;
    --_btn-size-gap: 0.25rem;
  }

  [part='base'][data-size='sm'] {
    --_btn-size-height: 2rem;
    --_btn-size-padding-inline: 0.625rem;
    --_btn-size-font-size: 0.875rem;
    --_btn-size-icon-size: 1rem;
    --_btn-size-gap: 0.375rem;
  }

  [part='base'][data-size='md'] {
    --_btn-size-height: 2.25rem;
    --_btn-size-padding-inline: 0.75rem;
    --_btn-size-font-size: 1rem;
    --_btn-size-icon-size: 1.125rem;
    --_btn-size-gap: 0.5rem;
  }

  [part='base'][data-size='lg'] {
    --_btn-size-height: 2.75rem;
    --_btn-size-padding-inline: 1rem;
    --_btn-size-font-size: 1.125rem;
    --_btn-size-icon-size: 1.25rem;
    --_btn-size-gap: 0.5rem;
  }

  [part='base'][data-size='xl'] {
    --_btn-size-height: 3.25rem;
    --_btn-size-padding-inline: 1.25rem;
    --_btn-size-font-size: 1.25rem;
    --_btn-size-icon-size: 1.5rem;
    --_btn-size-gap: 0.625rem;
  }

  /* Density modes */
  [part='base'][data-density='compact'] {
    --_btn-density-height-delta: -0.25rem;
    --_btn-density-gap-delta: -0.125rem;
    --war-button-density-scale: 0.88;
    padding-block: var(--war-button-padding-block, 0.0625rem);
  }

  [part='base'][data-density='comfortable'] {
    --_btn-density-height-delta: 0rem;
    --_btn-density-gap-delta: 0rem;
    --war-button-density-scale: 1;
  }

  [part='base'][data-density='spacious'] {
    --_btn-density-height-delta: 0.375rem;
    --_btn-density-gap-delta: 0.125rem;
    --war-button-density-scale: 1.15;
    padding-block: var(--war-button-padding-block, var(--war-space-xs));
  }

  :host [part='base']:not([data-variant='link']) {
    min-block-size: calc(
      var(
          --war-button-height,
          var(
            --war-button-min-height,
            var(--_btn-size-height, var(--war-control-block-size))
          )
        ) +
        var(--_btn-density-height-delta, 0rem)
    );
    block-size: var(--war-button-height, auto);
    padding-inline: var(
      --war-button-padding-inline,
      var(--_btn-size-padding-inline, var(--war-control-padding-inline))
    );
    font-size: var(--war-button-font-size, var(--_btn-size-font-size, inherit));
    gap: calc(
      var(--war-button-gap, var(--_btn-size-gap, var(--war-space-xs))) +
        var(--_btn-density-gap-delta, 0rem)
    );
    max-inline-size: min(100%, var(--war-button-max-width, 100%));
  }

  :host [part='base'][data-min-width]:not([data-variant='link']) {
    min-inline-size: var(--war-button-min-width, 0px);
  }

  :host [part='base'][data-overflow='wrap']:not([data-variant='link']) {
    block-size: auto;
  }

  /* Shapes */
  [part='base'][data-shape='square'] {
    border-radius: 0;
  }

  [part='base'][data-shape='rounded'] {
    border-radius: var(
      --war-button-radius-rounded,
      var(--war-radius-lg, 0.75rem)
    );
  }

  [part='base'][data-shape='pill'] {
    border-radius: var(--war-radius-full, 9999px);
  }

  [part='base'][data-shape='pill'][data-overflow='wrap'],
  [part='base'][data-shape='pill'][data-multiline] {
    border-radius: calc(
      var(--war-button-height, var(--_btn-size-height, 2.25rem)) / 2
    );
  }

  [part='base'][data-shape='circle'] {
    border-radius: var(--war-radius-full, 9999px);
    inline-size: calc(
      var(
          --war-button-height,
          var(--_btn-size-height, var(--war-control-block-size))
        ) +
        var(--_btn-density-height-delta, 0rem)
    );
    block-size: calc(
      var(
          --war-button-height,
          var(--_btn-size-height, var(--war-control-block-size))
        ) +
        var(--_btn-density-height-delta, 0rem)
    );
    min-inline-size: 0;
    padding-inline: 0;
    padding-block: 0;
    flex-shrink: 0;
    justify-content: center;
  }

  [part='base'][data-shape='circle'] [part='label'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
    clip-path: inset(50%);
  }

  /* Overflow & text/icon alignment */
  [part='base'][data-overflow='ellipsis'] [part='label'] {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [part='base'][data-overflow='clip'] [part='label'] {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: clip;
    white-space: nowrap;
  }

  [part='base'][data-overflow='wrap'] [part='label'] {
    white-space: normal;
    overflow-wrap: anywhere;
    word-break: normal;
    line-height: max(1.2, var(--war-button-line-height, 1.35));
  }

  [part='base'][data-overflow='wrap'][data-max-lines='1'] [part='label'] {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  [part='base'][data-overflow='wrap'][data-clamped] [part='label'] {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--_btn-max-lines, 2);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  [part='base'][data-icon-align='top'] {
    align-items: flex-start;
  }

  [part='base'][data-text-align='start'] [part='label'] {
    text-align: start;
  }

  [part='base'][data-text-align='center'] [part='label'] {
    text-align: center;
  }

  [part='base'][data-text-align='end'] [part='label'] {
    text-align: end;
  }

  /* Logical content alignment */
  [part='base'][data-content-align='start'] {
    justify-content: flex-start;
  }

  [part='base'][data-content-align='center'] {
    justify-content: center;
  }

  [part='base'][data-content-align='end'] {
    justify-content: flex-end;
  }

  [part='base'][data-content-align='space-between'] {
    justify-content: flex-start;
  }

  [part='base'][data-content-align='space-between'][data-has-end]:not(
      [data-shape='circle']
    )
    [part='end'] {
    display: inline-flex;
    align-items: center;
    margin-inline-start: auto;
    flex-shrink: 0;
  }

  /* RTL directional icon mirroring */
  :host(:dir(rtl))
    [part='base'][data-mirror-rtl]
    [part='intent-icon'][data-directional],
  [part='base'][data-dir='rtl'][data-mirror-rtl]
    [part='intent-icon'][data-directional],
  :host(:dir(rtl))
    [part='base'][data-mirror-rtl]
    [part='start']
    ::slotted([data-directional]),
  [part='base'][data-dir='rtl'][data-mirror-rtl]
    [part='start']
    ::slotted([data-directional]),
  :host(:dir(rtl))
    [part='base'][data-mirror-rtl]
    [part='end']
    ::slotted([data-directional]),
  [part='base'][data-dir='rtl'][data-mirror-rtl]
    [part='end']
    ::slotted([data-directional]) {
    transform: scaleX(-1);
  }

  /* Invisible touch target extension */
  [part='base'][data-hit-area='always']::after {
    content: '';
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 50%;
    transform: translate(-50%, -50%);
    min-inline-size: max(100%, var(--_btn-hit-area, 0px));
    min-block-size: max(100%, var(--_btn-hit-area, 0px));
    border-radius: inherit;
    background: transparent;
    pointer-events: auto;
  }

  @media (pointer: coarse) {
    [part='base'][data-hit-area='coarse']::after {
      content: '';
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      transform: translate(-50%, -50%);
      min-inline-size: max(100%, var(--_btn-hit-area, 0px));
      min-block-size: max(100%, var(--_btn-hit-area, 0px));
      border-radius: inherit;
      background: transparent;
      pointer-events: auto;
    }
  }

  :host([data-pointer='coarse']) [part='base'][data-hit-area='coarse']::after {
    content: '';
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 50%;
    transform: translate(-50%, -50%);
    min-inline-size: max(100%, var(--_btn-hit-area, 0px));
    min-block-size: max(100%, var(--_btn-hit-area, 0px));
    border-radius: inherit;
    background: transparent;
    pointer-events: auto;
  }

  /* Truncation tooltip */
  [part='tooltip'] {
    position: absolute;
    inset-block-end: calc(100% + var(--war-space-xs));
    inset-inline-start: 50%;
    transform: translateX(-50%);
    z-index: var(--war-z-tooltip, 300);
    max-inline-size: min(20rem, 80vw);
    padding-block: var(--war-space-2xs);
    padding-inline: var(--war-space-sm);
    border-radius: var(--war-radius-sm);
    background-color: var(--war-color-on-surface);
    color: var(--war-color-surface);
    font-size: var(--war-font-size-xs);
    font-weight: var(--war-font-weight-normal);
    line-height: var(--war-line-height-normal);
    white-space: normal;
    pointer-events: none;
    box-shadow: var(--war-elevation-sm);
  }

  [part='tooltip'][hidden] {
    display: none;
  }

  /* Intent token sets */
  [part='base'][data-intent='primary'] {
    --_btn-color: var(--war-color-primary);
    --_btn-on: var(--war-color-on-primary);
    --_btn-soft-bg: var(--war-color-primary-container);
    --_btn-soft-fg: var(--war-color-on-primary-container);
  }

  [part='base'][data-intent='secondary'] {
    --_btn-color: var(--war-color-secondary);
    --_btn-on: var(--war-color-on-secondary);
    --_btn-soft-bg: var(
      --war-color-secondary-container,
      color-mix(
        in srgb,
        var(--war-color-secondary) 14%,
        var(--war-color-surface)
      )
    );
    --_btn-soft-fg: var(
      --war-color-on-secondary-container,
      var(--war-color-secondary)
    );
  }

  [part='base'][data-intent='neutral'] {
    --_btn-color: var(--war-color-neutral);
    --_btn-on: var(--war-color-on-neutral);
    --_btn-soft-bg: var(--war-color-neutral-container);
    --_btn-soft-fg: var(--war-color-on-neutral-container);
  }

  [part='base'][data-intent='success'] {
    --_btn-color: var(--war-color-success);
    --_btn-on: var(--war-color-on-success);
    --_btn-soft-bg: var(--war-color-success-container);
    --_btn-soft-fg: var(--war-color-on-success-container);
  }

  [part='base'][data-intent='warning'] {
    --_btn-color: var(--war-color-warning);
    --_btn-on: var(--war-color-on-warning);
    --_btn-soft-bg: var(--war-color-warning-container);
    --_btn-soft-fg: var(--war-color-on-warning-container);
  }

  [part='base'][data-intent='danger'] {
    --_btn-color: var(--war-color-danger);
    --_btn-on: var(--war-color-on-danger);
    --_btn-soft-bg: var(--war-color-danger-container);
    --_btn-soft-fg: var(--war-color-on-danger-container);
  }

  [part='base'][data-intent='info'] {
    --_btn-color: var(--war-color-info);
    --_btn-on: var(--war-color-on-info);
    --_btn-soft-bg: var(--war-color-info-container);
    --_btn-soft-fg: var(--war-color-on-info-container);
  }

  /* Custom / registered intent values are supplied via inline --_btn-* custom props */
  [part='base'][data-custom-intent] {
    --_btn-color: var(--_custom-base, var(--war-color-neutral));
    --_btn-on: var(--_custom-on, var(--war-color-on-neutral));
    --_btn-soft-bg: var(--_custom-soft-bg, var(--war-color-neutral-container));
    --_btn-soft-fg: var(
      --_custom-soft-fg,
      var(--war-color-on-neutral-container)
    );
    --_btn-custom-border: var(--_custom-border, var(--_btn-color));
  }

  /* Variant mapping (orthogonal to intent) */
  [part='base'][data-variant='solid'] {
    --_btn-bg: var(--_btn-color);
    --_btn-fg: var(--_btn-on);
    --_btn-border: var(--_btn-custom-border, var(--_btn-color));
  }

  [part='base'][data-variant='tonal'] {
    --_btn-bg: var(--_btn-soft-bg);
    --_btn-fg: var(--_btn-soft-fg);
    --_btn-border: transparent;
  }

  [part='base'][data-variant='outlined'] {
    --_btn-bg: transparent;
    --_btn-fg: var(--_btn-color);
    --_btn-border: var(--_btn-custom-border, var(--_btn-color));
  }

  [part='base'][data-variant='ghost'] {
    --_btn-bg: transparent;
    --_btn-fg: var(--_btn-color);
    --_btn-border: transparent;
  }

  [part='base'][data-variant='link'] {
    --_btn-bg: transparent;
    --_btn-fg: var(--_btn-color);
    --_btn-border: transparent;
    min-inline-size: auto;
    min-block-size: auto;
    padding-inline: 0;
    padding-block: 0;
    border-width: 0;
    border-radius: var(--war-radius-sm);
    vertical-align: baseline;
    font-weight: var(--war-button-font-weight, inherit);
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }

  [part='base'][data-variant='link']::before {
    display: none;
  }

  [part='base'][data-variant='link'][data-underline='hover'] {
    text-decoration: none;
  }

  [part='base'][data-variant='link'][data-underline='hover']:hover:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='link'][data-underline='hover']:focus-visible,
  [part='base'][data-variant='link'][data-underline='hover'][data-forced-state='hover'],
  [part='base'][data-variant='link'][data-underline='hover'][data-forced-state='focus'] {
    text-decoration: underline;
  }

  [part='base'][data-variant='link'][data-underline='none'] {
    text-decoration: none;
  }

  [part='base'][data-variant='link'][data-underline='none']:hover:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='link'][data-underline='none']:focus-visible,
  [part='base'][data-variant='link'][data-underline='none'][data-forced-state='hover'],
  [part='base'][data-variant='link'][data-underline='none'][data-forced-state='focus'] {
    background-color: color-mix(in srgb, var(--_btn-color) 10%, transparent);
    box-shadow: inset 0 -1px 0 currentColor;
  }

  [part='base'][data-variant='elevated'] {
    --_btn-bg: var(--war-color-surface);
    --_btn-fg: var(--_btn-color);
    --_btn-border: var(--war-color-border-subtle);
    --_btn-shadow: var(--war-button-shadow-1);
  }

  [part='base'][data-variant='elevated'][data-elevation='0'] {
    --_btn-bg: var(--_btn-soft-bg);
    --_btn-fg: var(--_btn-soft-fg);
    --_btn-border: transparent;
    --_btn-shadow: var(--war-button-shadow-0);
  }

  [part='base'][data-variant='elevated'][data-elevation='1'] {
    --_btn-shadow: var(--war-button-shadow-1);
  }

  [part='base'][data-variant='elevated'][data-elevation='2'] {
    --_btn-shadow: var(--war-button-shadow-2);
  }

  [part='base'][data-variant='elevated'][data-elevation='3'] {
    --_btn-shadow: var(--war-button-shadow-3);
  }

  [part='base'][data-variant='elevated'][data-elevation='0']:hover:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='0'][data-forced-state='hover'] {
    --_btn-shadow: var(--war-button-shadow-1);
  }

  [part='base'][data-variant='elevated'][data-elevation='1']:hover:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='1'][data-forced-state='hover'] {
    --_btn-shadow: var(--war-button-shadow-2);
  }

  [part='base'][data-variant='elevated'][data-elevation='2']:hover:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='2'][data-forced-state='hover'] {
    --_btn-shadow: var(--war-button-shadow-3);
  }

  [part='base'][data-variant='elevated'][data-elevation='3']:hover:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='3'][data-forced-state='hover'] {
    --_btn-shadow: var(--war-button-shadow-3);
  }

  [part='base'][data-variant='elevated'][data-elevation='0']:active:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='0'][data-forced-state='active'],
  [part='base'][data-variant='elevated'][data-elevation='1']:active:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='1'][data-forced-state='active'] {
    --_btn-shadow: var(--war-button-shadow-0);
  }

  [part='base'][data-variant='elevated'][data-elevation='2']:active:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='2'][data-forced-state='active'] {
    --_btn-shadow: var(--war-button-shadow-1);
  }

  [part='base'][data-variant='elevated'][data-elevation='3']:active:not(
      [aria-disabled='true']
    ),
  [part='base'][data-variant='elevated'][data-elevation='3'][data-forced-state='active'] {
    --_btn-shadow: var(--war-button-shadow-2);
  }

  /* Dark-mode elevated surface tint so elevation separates from dark page surface */
  :host([data-war-theme='dark'])
    [part='base'][data-variant='elevated']:not([data-elevation='0']),
  :host([data-resolved-scheme='dark'])
    [part='base'][data-variant='elevated']:not([data-elevation='0']) {
    --_btn-bg: color-mix(
      in srgb,
      var(--war-color-on-surface) 8%,
      var(--war-color-surface)
    );
  }

  :host([data-war-theme='dark'])
    [part='base'][data-variant='elevated'][data-elevation='2'],
  :host([data-resolved-scheme='dark'])
    [part='base'][data-variant='elevated'][data-elevation='2'] {
    --_btn-bg: color-mix(
      in srgb,
      var(--war-color-on-surface) 11%,
      var(--war-color-surface)
    );
  }

  :host([data-war-theme='dark'])
    [part='base'][data-variant='elevated'][data-elevation='3'],
  :host([data-resolved-scheme='dark'])
    [part='base'][data-variant='elevated'][data-elevation='3'] {
    --_btn-bg: color-mix(
      in srgb,
      var(--war-color-on-surface) 14%,
      var(--war-color-surface)
    );
  }

  @media (prefers-color-scheme: dark) {
    :host(:not([data-war-theme='light']):not([data-resolved-scheme='light']))
      [part='base'][data-variant='elevated']:not([data-elevation='0']) {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-on-surface) 8%,
        var(--war-color-surface)
      );
    }
  }

  /* Gradient variant */
  [part='base'][data-variant='gradient'] {
    --_grad-from: var(
      --war-button-gradient-from,
      var(--_custom-grad-from, var(--_btn-color))
    );
    --_grad-to: var(
      --war-button-gradient-to,
      var(
        --_custom-grad-to,
        color-mix(in srgb, var(--_btn-color) 72%, var(--war-color-on-surface))
      )
    );
    --_btn-bg: var(--_grad-from);
    --_btn-bg-image: linear-gradient(
      var(--war-button-gradient-angle, 135deg),
      var(--_grad-from),
      var(--_grad-to)
    );
    --_btn-fg: var(--_custom-grad-fg, var(--_btn-on));
    --_btn-border: transparent;
  }

  [part='base'][data-variant='gradient'][data-gradient-flat] {
    --_btn-bg-image: none;
  }

  [part='base'][data-variant='gradient']:hover:not([aria-disabled='true']),
  [part='base'][data-variant='gradient'][data-forced-state='hover'] {
    filter: brightness(1.06);
  }

  [part='base'][data-variant='gradient']:active:not([aria-disabled='true']),
  [part='base'][data-variant='gradient'][data-forced-state='active'] {
    filter: brightness(0.94);
  }

  /* Interaction state layers (hover & active) */
  @media (hover: hover) {
    [part='base']:hover:not([aria-disabled='true'])::before {
      opacity: var(--war-button-hover-opacity, 0.08);
    }
  }

  [part='base'][data-forced-state='hover']:not([aria-disabled='true'])::before {
    opacity: var(--war-button-hover-opacity, 0.08);
  }

  [part='base']:active:not([aria-disabled='true'])::before,
  [part='base'][data-forced-state='active']:not(
      [aria-disabled='true']
    )::before {
    opacity: var(--war-button-active-opacity, 0.14);
  }

  /* Inverse / on-dark surface rendering */
  [part='base'][data-inverse] {
    --war-button-focus-ring-color: var(--war-color-surface);
    --_inv-tint: color-mix(
      in srgb,
      var(--_btn-color) 35%,
      var(--war-color-surface)
    );
    --_inv-soft-bg: color-mix(
      in srgb,
      var(--war-color-surface) 16%,
      transparent
    );
  }

  [part='base'][data-inverse][data-variant='solid'] {
    --_btn-bg: var(--war-color-surface);
    --_btn-fg: var(--_btn-color);
    --_btn-border: var(--war-color-surface);
  }

  [part='base'][data-inverse][data-variant='tonal'] {
    --_btn-bg: var(--_inv-soft-bg);
    --_btn-fg: var(--war-color-surface);
    --_btn-border: color-mix(
      in srgb,
      var(--war-color-surface) 24%,
      transparent
    );
  }

  [part='base'][data-inverse][data-variant='outlined'] {
    --_btn-bg: transparent;
    --_btn-fg: var(--_inv-tint);
    --_btn-border: var(--_inv-tint);
  }

  [part='base'][data-inverse][data-variant='ghost'],
  [part='base'][data-inverse][data-variant='link'] {
    --_btn-bg: transparent;
    --_btn-fg: var(--_inv-tint);
    --_btn-border: transparent;
  }

  [part='base'][data-inverse][data-variant='elevated'] {
    --_btn-bg: color-mix(
      in srgb,
      var(--war-color-surface) 16%,
      var(--war-color-on-surface)
    );
    --_btn-fg: var(--war-color-surface);
    --_btn-border: color-mix(
      in srgb,
      var(--war-color-surface) 28%,
      transparent
    );
  }

  [part='base'][data-inverse][data-variant='gradient'] {
    --_btn-fg: var(--war-color-surface);
  }

  /* Dashed add-action modifier (outlined & ghost) */
  [part='base'][data-dashed] {
    border-style: dashed;
    --_btn-fg: color-mix(
      in srgb,
      var(--_btn-color) 75%,
      var(--war-color-on-surface)
    );
    --_btn-border: var(--war-color-border);
  }

  [part='base'][data-dashed][data-inverse] {
    --_btn-fg: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
    --_btn-border: color-mix(
      in srgb,
      var(--war-color-surface) 65%,
      transparent
    );
  }

  [part='base'][data-dashed]:hover:not([aria-disabled='true']),
  [part='base'][data-dashed][data-forced-state='hover'] {
    --_btn-fg: var(--_btn-color);
    --_btn-border: var(--_btn-color);
  }

  [part='base'][data-dashed][data-inverse]:hover:not([aria-disabled='true']),
  [part='base'][data-dashed][data-inverse][data-forced-state='hover'] {
    --_btn-fg: var(--war-color-surface);
    --_btn-border: var(--war-color-surface);
  }

  /* Call-to-action (CTA) modifier & subtle finite attention effect */
  [part='base'][data-cta] {
    min-block-size: max(
      24px,
      var(
        --war-button-cta-min-height,
        calc(var(--war-control-block-size) + var(--war-space-sm))
      )
    );
    padding-inline: var(
      --war-button-cta-padding-inline,
      calc(var(--war-control-padding-inline) + var(--war-space-sm))
    );
    font-size: var(--war-button-cta-font-size, var(--war-font-size-lg));
    font-weight: var(--war-button-cta-font-weight, 700);
    letter-spacing: 0.01em;
  }

  [part='base'][data-attention] {
    animation: war-button-attention 1.2s ease-in-out 2;
  }

  @keyframes war-button-attention {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.03);
    }
  }

  :host([motion='reduce']) *,
  :host([motion='reduce']) *::before,
  :host([motion='reduce']) *::after {
    animation: none !important;
    transition: none !important;
  }

  @media (prefers-reduced-motion: reduce) {
    [part='base'],
    [part='base']::before {
      transition: none;
    }

    [part='base'][data-attention] {
      animation: none;
    }
  }

  :host([data-reduced-motion]) [part='base'][data-attention] {
    animation: none;
  }

  /* Pressed / selected toggle visuals with non-color indicator */
  [part='base'][aria-pressed='true'] {
    box-shadow:
      inset 0 0 0 2px var(--war-button-pressed-indicator, currentColor),
      var(--war-button-shadow, var(--_btn-shadow, none));
  }

  [part='base'][aria-pressed='true'][data-variant='ghost'],
  [part='base'][aria-pressed='true'][data-variant='outlined'] {
    --_btn-bg: var(--war-button-pressed-background, var(--_btn-soft-bg));
    --_btn-fg: var(--war-button-pressed-foreground, var(--_btn-soft-fg));
    --_btn-border: var(--war-button-pressed-border, var(--_btn-color));
  }

  [part='base'][aria-pressed='true'][data-variant='tonal'] {
    --_btn-bg: var(--war-button-pressed-background, var(--_btn-color));
    --_btn-fg: var(--war-button-pressed-foreground, var(--_btn-on));
  }

  [part='base'][aria-pressed='true'][data-variant='solid'],
  [part='base'][aria-pressed='true'][data-variant='gradient'] {
    box-shadow:
      0 0 0 2px var(--war-color-surface),
      0 0 0 4px var(--war-button-pressed-border, var(--_btn-color));
  }

  /* Disabled & busy states */
  [part='base'][aria-disabled='true']:not([aria-busy='true']) {
    background-color: var(--war-color-disabled);
    background-image: none;
    color: var(--war-color-on-disabled);
    border-color: var(--war-color-border-subtle);
    box-shadow: none;
    cursor: default;
  }

  [part='base'][data-variant='link'][aria-disabled='true']:not(
      [aria-busy='true']
    ) {
    background-color: transparent;
    border-color: transparent;
  }

  [part='base'][aria-busy='true'] {
    cursor: progress;
  }

  [part='spinner'] {
    inline-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, var(--war-space-lg))
    );
    block-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, var(--war-space-lg))
    );
    flex-shrink: 0;
    border: var(--war-border-width) solid currentColor;
    border-inline-end-style: dotted;
    border-radius: var(--war-radius-lg);
    animation: spin var(--war-duration-slow) linear infinite;
  }

  [part='base'][data-locked] {
    box-sizing: border-box;
  }

  [part='base'][data-locked] [part='label'] {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [part='label'][data-hidden] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
    clip-path: inset(50%);
  }

  @keyframes spin {
    to {
      transform: rotate(1turn);
    }
  }

  /* High-contrast theme overrides */
  :host([data-war-theme='high-contrast']) [part='base'] {
    --war-button-border-width: 2px;
    box-shadow: none;
    background-image: none;
  }

  /* Windows forced-colors / high-contrast mode + preview attribute */
  @media (forced-colors: active) {
    [part='base'] {
      forced-color-adjust: auto;
      background-color: ButtonFace;
      background-image: none;
      color: ButtonText;
      border: var(--war-button-border-width, 1px) solid ButtonText;
      box-shadow: none;
    }

    [part='base'][data-dashed] {
      border-style: dashed;
    }

    [part='base'][data-variant='link'] {
      background-color: transparent;
      border-color: transparent;
      color: LinkText;
    }

    [part='base'][aria-pressed='true'] {
      background-color: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [part='base'][aria-disabled='true']:not([aria-busy='true']) {
      background-color: ButtonFace;
      color: GrayText;
      border-color: GrayText;
    }

    [part='base']:focus-visible,
    [part='base'][data-forced-state='focus'] {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }

  :host([forced-colors]) [part='base'] {
    background-color: ButtonFace;
    background-image: none;
    color: ButtonText;
    border: var(--war-button-border-width, 1px) solid ButtonText;
    box-shadow: none;
  }

  :host([forced-colors]) [part='base'][data-dashed] {
    border-style: dashed;
  }

  :host([forced-colors]) [part='base'][data-variant='link'] {
    background-color: transparent;
    border-color: transparent;
    color: LinkText;
  }

  :host([forced-colors]) [part='base'][aria-pressed='true'] {
    background-color: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }

  :host([forced-colors])
    [part='base'][aria-disabled='true']:not([aria-busy='true']) {
    background-color: ButtonFace;
    color: GrayText;
    border-color: GrayText;
  }

  :host([forced-colors]) [part='base']:focus-visible,
  :host([forced-colors]) [part='base'][data-forced-state='focus'] {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }

  [part='base']:active:not([aria-disabled='true']) {
    transform: scale(var(--war-button-press-scale, 1));
  }

  :host([unstyled]) [part] {
    all: revert;
  }

  :host([unstyled]) [part='base']:focus-visible {
    outline: var(--war-focus-ring-width, 2px) solid currentcolor;
  }

  :host([unstyled]:not([keep-focus-ring])) [part='base']:focus-visible {
    outline: revert;
  }
`;
