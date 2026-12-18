import { css } from 'lit';

export const menuBarStylesModes = css`
      :host([density='compact']) [part~='item'] {
        min-block-size: 1.5rem;
        padding-inline: var(--war-space-xs);
      }
      :host([density='spacious']) [part~='item'] {
        min-block-size: 2.75rem;
        padding-inline: var(--war-space-md);
      }
      :host([theme='high-contrast']) {
        background: Canvas;
        color: CanvasText;
        border-block-end: 2px solid CanvasText;
      }
      :host([theme='high-contrast']) [part~='item'] {
        border: 1px solid CanvasText;
      }
      :host([motion='reduce']) {
        transition: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host {
          transition: none;
        }
      }
      @media (forced-colors: active) {
        [part~='item'][aria-current] {
          outline: 2px solid Highlight;
        }
      }
      @media print {
        [part='bar'] {
          flex-wrap: wrap;
          overflow: visible;
        }
      }
`;
