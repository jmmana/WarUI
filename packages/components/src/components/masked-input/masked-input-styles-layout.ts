import { css } from 'lit';

/** Styles (layout) for WarMaskedInput. */
export const MASKED_INPUT_LAYOUT_STYLES = css`
      :host {
        position: relative;
      }
      :host([auto-width]) {
        display: inline-block;
      }
      :host([auto-width]) [part='input'] {
        flex: none;
        width: auto;
      }
      :host([align='center']) [part='input'] {
        text-align: center;
      }
      :host([align='end']) [part='input'] {
        text-align: end;
      }
      :host([tabular-nums]) [part='input'] {
        font-variant-numeric: tabular-nums;
        letter-spacing: var(--war-masked-input-letter-spacing, 0.05em);
      }
      [part='input'] {
        caret-color: var(--war-masked-input-caret-color, auto);
      }
      :host([palette]) .cell {
        border-block-end-width: 4px;
      }
      :host([palette]) .cell[data-group='0'] {
        border-block-end-color: var(--war-palette-1);
      }
      :host([palette]) .cell[data-group='1'] {
        border-block-end-color: var(--war-palette-2);
      }
      :host([palette]) .cell[data-group='2'] {
        border-block-end-color: var(--war-palette-3);
      }
      :host([palette]) .cell[data-group='3'] {
        border-block-end-color: var(--war-palette-4);
      }
      :host([label-writing-mode='vertical-rl']) :is([part='label'], .extra) {
        writing-mode: vertical-rl;
        line-height: 1.8;
      }
      :host([label-writing-mode='vertical-lr']) :is([part='label'], .extra) {
        writing-mode: vertical-lr;
        line-height: 1.8;
      }
      [part='input']::selection {
        background: var(--war-masked-input-selection-background, Highlight);
        color: var(--war-masked-input-selection-color, HighlightText);
      }
      :host([ghost]) [part='input'],
      :host([ghost]) .ghost,
      :host(:is([layout='boxes'], [layout='segments'])) .cell {
        font-family: var(--war-masked-input-mono-font, ui-monospace, monospace);
      }
      .ghost {
        position: absolute;
        pointer-events: none;
        white-space: pre;
        user-select: none;
        color: var(--war-masked-input-ghost-color, GrayText);
      }
      .ghost i {
        font-style: normal;
        visibility: hidden;
      }
      :host(:is([layout='boxes'], [layout='segments'])) [part='input'] {
        opacity: 0;
      }
      .boxes {
        position: absolute;
        pointer-events: none;
        display: flex;
        gap: var(--war-masked-input-box-gap, 4px);
        align-items: center;
      }
      .cell {
        box-sizing: border-box;
        min-width: var(--war-masked-input-box-size, 1.6em);
        height: var(--war-masked-input-box-size, 1.6em);
        display: grid;
        place-items: center;
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 4px);
      }
      :host([layout='segments']) .cell {
        padding-inline: 0.4em;
      }
      .cell[data-literal] {
        border-color: transparent;
        min-width: 0.6em;
      }
      :host(:focus-within) .cell[data-active] {
        outline: 2px solid var(--war-color-focus, Highlight);
      }
      .extra {
        font-size: 0.875em;
        margin-block-start: 4px;
      }
      pre.extra {
        overflow: auto;
        max-height: 12em;
      }
      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([data-feedback='shake']) [part='field'] {
        animation: war-mask-shake
          var(--war-masked-input-feedback-duration, 0.3s);
      }
      :host([data-feedback='pulse']) [part='field'] {
        animation: war-mask-pulse
          var(--war-masked-input-feedback-duration, 0.3s);
      }
      @keyframes war-mask-shake {
        25% {
          translate: -4px 0;
        }
        75% {
          translate: 4px 0;
        }
      }
      @keyframes war-mask-pulse {
        50% {
          outline: 3px solid var(--war-color-danger, Mark);
        }
      }
      :host([motion='reduce']) [part='field'] {
        animation: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='field'] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        .cell {
          border-color: CanvasText;
        }
        .cell[data-literal] {
          border-color: Canvas;
        }
      }
`;
