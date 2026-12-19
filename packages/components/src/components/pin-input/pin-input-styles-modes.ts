import { css } from 'lit';

export const pinInputStylesModes = css`
      :host([writing-mode='vertical-rl']) {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) {
        writing-mode: vertical-lr;
      }
      [part='message'],
      [part='amount'] {
        display: block;
        line-height: 1.6;
        unicode-bidi: isolate;
      }
      :host([resize-mode='fit']) {
        display: block;
        container-type: inline-size;
      }
      :host([resize-mode='fit']) [part='cell']:not([data-single]) {
        inline-size: min(
          var(--war-pin-input-cell-size),
          calc(80cqi / var(--war-pin-length, 6))
        );
      }
      :host([paused]) * {
        animation-play-state: paused;
      }
      [part='empty'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='toggle'] {
        font: inherit;
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        cursor: pointer;
      }
`;
