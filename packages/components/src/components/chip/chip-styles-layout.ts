import { css } from 'lit';

/** Styles of the chip component: layout. */
export const chipLayoutStyles = css`
  :host {
    display: inline-block;
    max-inline-size: min(100%, var(--war-chip-max-inline-size, 20rem));
    vertical-align: middle;
    --war-chip-fill: var(--war-color-surface);
    --war-chip-text: var(--war-color-on-surface);
    --war-chip-stroke: var(--war-color-border-subtle);
  }
  :host([hidden]) {
    display: none;
  }
  [part='base'] {
    display: flex;
    align-items: center;
    min-block-size: var(
      --war-chip-min-block-size,
      var(--war-control-block-size)
    );
    border: var(--war-chip-border-width, var(--war-border-width)) solid
      var(--war-chip-border, var(--war-chip-stroke));
    border-radius: var(--war-chip-radius, var(--war-radius-lg));
    background: var(--war-chip-background, var(--war-chip-fill));
    color: var(--war-chip-foreground, var(--war-chip-text));
    box-shadow: var(--war-chip-shadow, var(--war-elevation-none));
    font-family: var(--war-chip-font-family, var(--war-font-family));
    font-weight: var(--war-chip-font-weight, var(--war-font-weight-normal));
    font-size: calc(
      var(--war-chip-font-size, var(--war-font-size-sm)) *
        var(--war-chip-font-scale, 1)
    );
    line-height: var(--war-chip-line-height, var(--war-line-height-normal));
  }
  :host([writing-mode='vertical-rl']) [part='base'] {
    writing-mode: vertical-rl;
    text-orientation: mixed;
  }
  :host([writing-mode='vertical-lr']) [part='base'] {
    writing-mode: vertical-lr;
    text-orientation: mixed;
  }
  [part='control'] {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--war-chip-gap, var(--war-space-xs));
    min-inline-size: 0;
    min-block-size: inherit;
    padding-inline: var(--war-chip-padding-inline, var(--war-space-sm));
    padding-block: 0;
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
  }
  button[part='control'],
  a[part='control'] {
    cursor: pointer;
  }
  button[part='control']:hover,
  a[part='control']:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
  button[part='control']:active,
  a[part='control']:active {
    background: color-mix(in srgb, currentColor 22%, transparent);
  }
  [part='control'][aria-disabled='true'] {
    cursor: default;
  }
  :host([size='sm']) [part='base'] {
    /* Never below 1.5rem (24 CSS px), even in compact density. */
    min-block-size: var(
      --war-chip-min-block-size,
      max(1.5rem, calc(var(--war-control-block-size) - var(--war-space-sm)))
    );
  }
  :host([size='lg']) [part='base'] {
    min-block-size: var(
      --war-chip-min-block-size,
      calc(var(--war-control-block-size) + var(--war-space-xs))
    );
    font-size: calc(
      var(--war-chip-font-size, var(--war-font-size-md)) *
        var(--war-chip-font-scale, 1)
    );
  }
  [part='content'] {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    padding-block: var(--war-space-xs);
  }
  [part='label'],
  [part='secondary'] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='label'][data-bidi='plaintext'] {
    unicode-bidi: plaintext;
  }
  [part='secondary'] {
    font-size: var(--war-font-size-xs, var(--war-font-size-sm));
    opacity: 0.8;
  }
  /* Directional icons opt in with data-war-mirror and flip in RTL. */
  [part='base'][dir='rtl'] ::slotted([data-war-mirror]) {
    transform: scaleX(-1);
  }
  [part='avatar'],
  [part='icon'],
  [part='trailing'],
  [part='status'],
  [part='check'] {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
  }
  [part='avatar'] {
    inline-size: var(--war-space-lg);
    block-size: var(--war-space-lg);
    margin-inline-start: calc(var(--war-space-xs) * -1);
    overflow: hidden;
    border-radius: var(--war-radius-lg);
    background: var(--war-color-surface-variant, var(--war-color-surface));
    font-size: var(--war-font-size-xs, var(--war-font-size-sm));
  }
  [part='avatar'] img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  [part='check'] {
    inline-size: 1em;
  }
  [part='check'][data-hidden] {
    visibility: hidden;
  }
  [part='count'] {
    unicode-bidi: isolate;
    font-variant-numeric: var(--war-chip-number-variant, tabular-nums);
    font-weight: var(--war-font-weight-semibold);
  }
  [part='remove'] {
    flex: none;
    align-self: stretch;
    padding-inline: var(--war-space-xs);
    border: 0;
    border-start-end-radius: inherit;
    border-end-end-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part='pin'],
  [part='menu-button'] {
    flex: none;
    align-self: stretch;
    padding-inline: var(--war-space-xs);
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part='pin'][aria-pressed='true'] {
    font-weight: var(--war-font-weight-semibold);
  }
  [part='remove']:hover,
  [part='pin']:hover,
  [part='menu-button']:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
`;
