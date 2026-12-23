import { css } from 'lit';

/** Estilos base del host, tokens de severidad, acento, indicador y forced-colors. */
export const ALERT_BASE_STYLES = css`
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
`;
