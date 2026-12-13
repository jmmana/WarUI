import { css } from 'lit';

export const themeStyles = css`
  :host([color-scheme='light']),
  :host([color-scheme='dark']),
  :host([color-scheme='auto']) {
    --war-color-surface: var(--war-color-surface);
    --war-color-on-surface: var(--war-color-on-surface);
    --war-color-border: var(--war-color-on-disabled);
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
  }
  :host([color-scheme='light']) {
    color-scheme: light;
  }
  :host([color-scheme='dark']) {
    color-scheme: dark;
  }
  :host([color-scheme='auto']) {
    color-scheme: light dark;
  }
  [part='base'] {
    border-radius: var(--war-dtp-radius, var(--war-radius-md));
  }
  :host([appearance='filled']) [part='base'] {
    background: color-mix(in srgb, var(--war-color-on-surface) 8%, transparent);
    border-color: transparent;
  }
  :host([appearance='borderless']) [part='base'] {
    border-color: transparent;
  }
  :host([size='sm']) {
    font-size: 0.8125rem;
  }
  :host([size='lg']) {
    font-size: 1.125rem;
  }
  .cell {
    min-inline-size: var(--war-dtp-cell-size, 2rem);
    min-block-size: var(--war-dtp-cell-size, 2rem);
    border-radius: var(--war-dtp-radius, var(--war-radius-md));
  }
  :host([density='compact']) .cell {
    --war-dtp-cell-size: 1.5rem;
    padding: 0;
  }
  :host([density='comfortable']) .cell {
    --war-dtp-cell-size: 2.5rem;
  }
  .panel {
    font-family: var(--war-dtp-font-family, inherit);
    font-size: var(--war-dtp-font-size, inherit);
  }
  .title {
    font-weight: var(
      --war-dtp-title-weight,
      var(--war-font-weight-semibold, 600)
    );
  }
  .cell:focus-visible,
  [part='input']:focus-visible {
    outline: var(--war-dtp-focus-width, 2px) solid
      var(
        --war-dtp-focus-color,
        var(--war-color-focus-ring, var(--war-color-on-surface))
      );
    outline-offset: var(--war-dtp-focus-offset, 1px);
  }
  :host([accent]) .cell[data-selected],
  :host([accent]) [part='confirm'] {
    color-scheme: light;
    background: var(--war-dtp-accent);
    color: var(--war-dtp-on-accent);
  }
  [part='base'][data-invalid] {
    border-color: var(--war-dtp-invalid-color, var(--war-color-danger));
  }
  [part='error'] {
    color: var(--war-dtp-invalid-color, var(--war-color-danger));
  }
  [part='popup'] {
    box-shadow: var(--war-dtp-elevation, var(--war-elevation-md));
    z-index: var(--war-dtp-z, 1000);
    border-radius: var(--war-dtp-radius, var(--war-radius-md));
  }
  [part='popup']:not([hidden]) .panel,
  [part='sheet']:not([hidden]) .panel {
    animation: war-dtp-in var(--war-dtp-motion, 160ms)
      var(--war-dtp-easing, ease-out);
  }
  @keyframes war-dtp-in {
    from {
      opacity: 0;
      transform: translateY(var(--war-dtp-motion-offset, 4px));
    }
  }
  :host([no-animation]) .panel {
    animation: none !important;
    transition: none !important;
  }
  .cell[data-weekend] {
    background: color-mix(in srgb, var(--war-color-on-surface) 7%, transparent);
  }
  .cell .second {
    display: block;
    font-size: 0.65em;
    opacity: 0.75;
  }
  [part='relative'] {
    font-size: 0.875em;
  }
  .with-presets[data-preset-layout='side'] {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
  }
  [part='presets'] {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    max-block-size: 20rem;
    overflow: auto;
  }
  [data-preset-layout='footer'] [part='presets'] {
    flex-direction: row;
    flex-wrap: wrap;
  }
  [part='presets'] button {
    font: inherit;
    color: inherit;
    text-align: start;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 0.25rem;
    padding: 0.25rem 0.5rem;
    min-block-size: 2rem;
  }
  [part='presets'] button[aria-pressed='true'] {
    border-color: var(--war-color-on-surface);
    font-weight: 600;
  }
  [part='presets'] button small {
    display: block;
    opacity: 0.75;
  }
  [part='preset-group'] {
    font-size: 0.75em;
    text-transform: uppercase;
    border-block-start: 1px solid var(--war-color-border);
    padding-block-start: 0.25rem;
  }
  .panel[data-variant='mobile'] .with-presets {
    display: block;
  }
  .panel[data-variant='mobile'] [part='presets'] {
    flex-direction: row;
    overflow-x: auto;
    white-space: nowrap;
  }
  .panel {
    touch-action: pan-y;
  }
  :host([data-pointer='coarse']) .cell,
  :host([data-pointer='coarse']) .panel button {
    min-block-size: 2.75rem;
    min-inline-size: 2.75rem;
  }
  /* The overlay anchors every panel; a sheet belongs to the bottom edge. */
  [part='sheet'] {
    inset: auto 0 0 !important;
    margin: 0 !important;
    box-sizing: border-box;
    padding-block-end: max(
      var(--war-space-sm, 0.5rem),
      env(safe-area-inset-bottom)
    );
    padding-inline: max(var(--war-space-sm, 0.5rem), env(safe-area-inset-left));
    overscroll-behavior: contain;
  }
  [part='sheet'][data-presentation='fullscreen'] {
    inset: 0 !important;
  }
  [part='grabber'] {
    display: block;
    inline-size: 3rem;
    block-size: 1.5rem;
    margin: 0 auto;
    border: 0;
    background: transparent;
    color: inherit;
    touch-action: none;
  }
  @media (orientation: landscape) and (max-height: 30rem) {
    [part='sheet'] {
      max-block-size: 100dvh;
      overflow: auto;
    }
    [part='sheet'] .cell {
      min-block-size: 2rem;
    }
  }
  .panel[data-variant='mobile'] [part='actions'],
  .panel[data-variant='mobile'] [part='footer'] {
    position: sticky;
    inset-block-end: 0;
    background: var(--war-color-surface);
  }
  .panel[data-variant='mobile'] + *,
  :host([data-variant='mobile']) [part='input'] {
    font-size: max(16px, 1em);
  }
  [part='wheel'] {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
  }
  [part='wheel'] [role='listbox'] {
    block-size: 11rem;
    overflow-y: auto;
    scroll-snap-type: y mandatory;
    overscroll-behavior: contain;
    touch-action: pan-y;
    display: flex;
    flex-direction: column;
  }
  [part='wheel'] [role='option'] {
    flex: 0 0 2.75rem;
    scroll-snap-align: center;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    min-inline-size: 4rem;
  }
  [part='wheel'] [aria-selected='true'] {
    border-block: 2px solid var(--war-color-on-surface);
    font-weight: 700;
  }
  @media (prefers-reduced-motion: reduce) {
    .panel {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto;
    }
  }
  @media (forced-colors: active) {
    .cell[data-selected] {
      background: var(--war-color-primary);
      color: var(--war-color-on-primary);
    }
    .cell[data-today] {
      border-color: var(--war-color-primary);
    }
    [part='presets'] button[aria-pressed='true'] {
      border-color: var(--war-color-primary);
    }
  }
  :host([touch-target-mode='auto']) .cell {
    min-inline-size: 2.75rem;
    min-block-size: 2.75rem;
  }
  :host([contrast='high']) .cell[data-range='middle'],
  :host([contrast='high']) .cell[data-preview] {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 32%,
      transparent
    );
  }
  :host([contrast='high']) .cell[data-selected],
  :host([contrast='high']) .cell[data-today] {
    outline: 2px solid var(--war-color-on-surface);
  }
  @media (prefers-contrast: more) {
    :host([contrast='auto']) .cell[data-range='middle'],
    :host([contrast='auto']) .cell[data-preview] {
      background: color-mix(
        in srgb,
        var(--war-color-on-surface) 32%,
        transparent
      );
    }
    :host([contrast='auto']) .cell[data-selected],
    :host([contrast='auto']) .cell[data-today] {
      outline: 2px solid var(--war-color-on-surface);
    }
  }
  [part='input'] {
    unicode-bidi: isolate;
  }
  [data-mirror='always'] {
    transform: scaleX(-1);
  }
  [data-mirror='never'] {
    direction: ltr;
    unicode-bidi: isolate;
  }
  .cell[data-weekend] {
    color: var(--war-drp-weekend-fg, inherit);
  }
  .cell[aria-disabled='true'] {
    color: var(--war-drp-disabled-fg, inherit);
    text-decoration: var(--war-drp-disabled-decoration, line-through);
  }
  .cell[data-outside-month] {
    opacity: var(--war-drp-outside-month-opacity, 0.5);
  }
  .cell[data-today] {
    box-shadow: var(
      --war-drp-today-indicator,
      inset 0 0 0 1px var(--war-color-on-surface)
    );
  }
`;
