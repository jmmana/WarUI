import { css } from 'lit';

/** Styles of the chip component: modes. */
export const chipModeStyles = css`
  [part='tooltip'][hidden] {
    display: none;
  }
  [part='tooltip'][data-placement='top'] {
    inset-block-start: auto;
    inset-block-end: 100%;
  }
  [part='tooltip'][data-align='end'] {
    inset-inline-start: auto;
    inset-inline-end: 0;
  }
  [part='base'][data-custom-color] {
    background: var(
      --war-chip-background,
      var(--war-chip-custom-fill, var(--war-chip-fill))
    );
    color: var(
      --war-chip-foreground,
      var(--war-chip-custom-text, var(--war-chip-text))
    );
    border-color: var(
      --war-chip-border,
      var(--war-chip-custom-border, var(--war-chip-stroke))
    );
  }
  [part='base'][data-custom-tone='light'] {
    --war-chip-custom-text: var(
      --war-chip-contrast-light,
      var(--war-color-on-primary)
    );
  }
  [part='base'][data-custom-tone='dark'] {
    --war-chip-custom-text: var(
      --war-chip-contrast-dark,
      var(--war-color-on-surface)
    );
  }
  @media print {
    [part='base'][data-custom-color] {
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      border-color: var(--war-color-border);
    }
  }
  [part='text-alternative'] {
    display: block;
    font-size: var(--war-font-size-sm);
    overflow-wrap: anywhere;
  }
  /* Motion override: reduce wins over the system preference, full ignores it. */
  :host([motion='reduce']) *,
  :host([motion='reduce']) *::before,
  :host([motion='reduce']) *::after,
  :host([motion='reduce'][data-removing]) [part='base'],
  :host([data-no-animate]) *,
  :host([data-no-animate]) *::before,
  :host([data-no-animate]) *::after {
    animation: none;
    transition: none;
  }
  [part='loading'],
  [part='feature-placeholder'] {
    display: inline-flex;
    flex: none;
    align-items: center;
    font-size: var(--war-font-size-xs, var(--war-font-size-sm));
    opacity: 0.85;
  }
  [part='state-message'] {
    font-size: var(--war-font-size-xs, var(--war-font-size-sm));
    opacity: 0.85;
  }
  [part='retry'] {
    flex: none;
    align-self: stretch;
    padding-inline: var(--war-space-xs);
    border: 0;
    border-start-end-radius: inherit;
    border-end-end-radius: inherit;
    background: transparent;
    color: var(--war-color-danger);
    font: inherit;
    font-weight: var(--war-font-weight-semibold);
    text-decoration: underline;
    cursor: pointer;
  }
  :host([data-health='error']) [part='base'] {
    border-color: var(--war-color-danger);
  }
  :host([data-health='loading']) [part='base'] {
    opacity: 0.85;
  }
  :host([data-compact]) [part='secondary'],
  :host([data-compact]) [part='trailing'] {
    display: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) *,
    :host(:not([motion='full'])) *::before,
    :host(:not([motion='full'])) *::after,
    :host(:not([motion='full'])[data-removing]) [part='base'] {
      animation: none;
      transition: none;
    }
  }
  :host([disabled]) [part='base'],
  [part='base'][data-disabled] {
    background: var(--war-color-disabled);
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  [part='base'][data-readonly] [part='control'] {
    cursor: default;
  }
  [part='base'][data-readonly] [part='control']:hover,
  [part='base'][data-readonly] [part='control']:active {
    background: transparent;
  }
  :host([data-war-theme='high-contrast']) {
    --war-focus-ring-width: calc(var(--war-focus-width) * 2);
  }
  :host([data-war-theme='high-contrast']) [part='base'] {
    border-width: calc(var(--war-border-width) * 2);
  }
  :host([data-war-theme='high-contrast'][selected]) [part='label'] {
    text-decoration: underline;
  }
  :host([data-war-theme='high-contrast'][disabled]) [part='base'] {
    border-style: dashed;
  }
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonText;
      background: ButtonFace;
      color: ButtonText;
      forced-color-adjust: auto;
    }
    [part='base'][data-custom-color] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }
    :host([selected]) [part='base'] {
      border-width: calc(var(--war-border-width) * 3);
      background: Highlight;
      color: HighlightText;
      border-color: HighlightText;
    }
    :host([selected]:not([variant='filter'])) [part='control']::before {
      content: '✓';
      content: '✓' / '';
    }
    :host([data-invalid]) [part='base'] {
      border-style: dashed;
    }
    :host([disabled]) [part='base'],
    [part='base'][data-disabled] {
      background: ButtonFace;
      border-color: GrayText;
      color: GrayText;
    }
    [part='control']:focus-visible,
    [part='remove']:focus-visible,
    [part='pin']:focus-visible,
    [part='menu-button']:focus-visible,
    [part='undo']:focus-visible {
      outline-color: CanvasText;
      outline-style: solid;
    }
    [part='tooltip'] {
      background: Canvas;
      border-color: CanvasText;
      color: CanvasText;
    }
  }
`;
