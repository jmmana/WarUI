import { css } from 'lit';

export const pinInputStylesMessage = css`
      [part='message'] {
        display: block;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface);
      }
      [part='message'][data-error] {
        color: var(--war-color-danger);
      }
      :host([size='sm']) {
        --war-pin-input-cell-size: 2.25rem;
      }
      :host([size='lg']) {
        --war-pin-input-cell-size: 3.5rem;
      }
      :host([shape='square']) [part='cell'] {
        border-radius: 0;
      }
      :host([shape='circle']) [part='cell']:not([data-single]) {
        border-radius: 50%;
      }
      [part='alternative'] {
        font: inherit;
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        cursor: pointer;
      }
      [part='cell'][disabled] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='cell'][data-single] {
        inline-size: calc(
          var(--war-pin-input-cell-size) * var(--war-pin-length)
        );
        letter-spacing: calc(var(--war-pin-input-cell-size) / 3);
        text-indent: calc(var(--war-pin-input-cell-size) / 3);
        background-image: repeating-linear-gradient(
          to right,
          transparent 0,
          transparent calc(var(--war-pin-input-cell-size) - 1px),
          var(--war-color-border) calc(var(--war-pin-input-cell-size) - 1px),
          var(--war-color-border) var(--war-pin-input-cell-size)
        );
      }
      [part='cell']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 2px;
      }
      :host([touch-targets]) {
        --war-pin-input-cell-size: 3rem;
      }
      :host([touch-targets]) button {
        min-block-size: 2.75rem;
        min-inline-size: 2.75rem;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='tooltip'],
      [part='text'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      @media (forced-colors: active) {
        [part='cell'] {
          border-color: CanvasText;
        }
        [part='cell']:focus-visible {
          outline-color: Highlight;
        }
        [part='cell'][data-selected] {
          background: Highlight;
          color: HighlightText;
        }
        :host([state='error']) [part='cell'] {
          border-style: dashed;
        }
        :host([state='success']) [part='cell'] {
          border-style: double;
        }
      }
`;
