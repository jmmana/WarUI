import { css } from 'lit';

/** Option body, avatar, badge, swatch, palette, and forced-colors styles for WarRadioGroup. */
export const radioGroupVariantStyles = css`
  .body {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    line-height: var(
      --war-radio-group-line-height,
      var(--war-line-height-normal)
    );
  }
  .numbers {
    font-variant-numeric: tabular-nums;
  }
  img,
  .avatar {
    max-inline-size: var(--war-radio-group-image, 4rem);
  }
  .avatar {
    display: inline-grid;
    place-content: center;
    inline-size: 2em;
    block-size: 2em;
    border-radius: 50%;
    border: 1px solid var(--war-color-border);
  }
  .badge {
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    padding-inline: var(--war-space-xs);
    font-size: var(--war-font-size-sm);
    margin-inline-start: var(--war-space-xs);
  }
  .swatch {
    display: inline-block;
    inline-size: 1.5em;
    block-size: 1.5em;
    border: 1px solid var(--war-color-border);
    border-radius: 50%;
    background: var(--_swatch, var(--war-color-surface));
  }
  :host([palette]) label[data-tone] {
    border-inline-start: 4px solid var(--_tone);
    padding-inline-start: var(--war-space-xs);
  }
  :host([variant='segmented']) .options,
  :host([variant='scale']) .options {
    display: inline-flex;
    flex-direction: row;
    flex-wrap: nowrap;
    gap: 0;
    padding: 2px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
  }
  :host([variant='button']) .options {
    flex-direction: row;
    flex-wrap: wrap;
  }
  :host([variant='segmented']) label,
  :host([variant='scale']) label,
  :host([variant='button']) label,
  :host([variant='card']) label,
  :host([variant='plan']) label,
  :host([variant='tile']) label,
  :host([variant='swatch']) label {
    position: relative;
    padding: var(--war-space-xs) var(--war-space-sm);
    border-radius: var(--war-radius-sm);
  }
  :host([variant='button']) label,
  :host([variant='card']) label,
  :host([variant='plan']) label,
  :host([variant='tile']) label {
    border: 1px solid var(--war-color-border);
  }
  :host([variant='segmented']) input[type='radio'],
  :host([variant='scale']) input[type='radio'],
  :host([variant='button']) input[type='radio'],
  :host([variant='card']) input[type='radio'],
  :host([variant='plan']) input[type='radio'],
  :host([variant='tile']) input[type='radio'],
  :host([variant='swatch']) input[type='radio'] {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  :host([variant='segmented']) label[data-checked],
  :host([variant='scale']) label[data-checked],
  :host([variant='button']) label[data-checked] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  :host([variant='segmented']) label[data-checked] :is(.description, .note),
  :host([variant='scale']) label[data-checked] :is(.description, .note),
  :host([variant='button']) label[data-checked] :is(.description, .note) {
    color: inherit;
    opacity: 1;
  }
  :host([variant='card']) label[data-checked],
  :host([variant='plan']) label[data-checked],
  :host([variant='tile']) label[data-checked],
  :host([variant='swatch']) label[data-checked] {
    outline: 3px solid var(--war-color-primary);
  }
  :host([variant]) label:focus-within {
    outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
      var(--war-focus-ring-color, var(--war-color-focus-ring));
  }
  .tooltip {
    position: absolute;
    z-index: 1;
    inset-block-start: 100%;
    inset-inline-start: 0;
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    padding: var(--war-space-xs);
  }
  .item {
    position: relative;
  }
  .scroller {
    overflow: auto;
    max-block-size: var(--war-radio-group-height, 16rem);
  }
  .spacer {
    flex: none;
    block-size: var(--_space, 0px);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .confirm {
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-xs);
  }
  .reveal {
    animation: reveal 150ms ease-out;
  }
  @keyframes reveal {
    from {
      opacity: 0;
    }
  }
  :host([writing-mode='vertical-rl']) .options {
    writing-mode: vertical-rl;
  }
  :host([writing-mode='vertical-lr']) .options {
    writing-mode: vertical-lr;
  }
  :host([theme='high-contrast']) {
    --war-color-border: CanvasText;
    --war-color-on-surface: CanvasText;
    --war-color-surface: Canvas;
    --war-color-primary: Highlight;
    --war-color-on-primary: HighlightText;
  }
  :host([theme='high-contrast']) .description {
    opacity: 1;
  }
  :host([motion='reduce']) * {
    animation: none !important;
    transition: none !important;
    transform: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) * {
      animation: none !important;
      transition: none !important;
      transform: none !important;
    }
  }
  @media (forced-colors: active) {
    label[data-checked] {
      outline: 2px solid Highlight;
    }
    .swatch {
      forced-color-adjust: none;
    }
  }
`;
