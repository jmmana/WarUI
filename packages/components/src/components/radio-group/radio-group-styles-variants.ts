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
