import { css } from 'lit';

/** Reduced motion, print and forced colors of the skeleton. */
export const skeletonCssMedia = css`
    @media (prefers-reduced-motion: reduce) {
      :host(:not([respect-reduced-motion='false'])) .block,
      :host(:not([respect-reduced-motion='false'])) .shimmer,
      :host(:not([respect-reduced-motion='false']))
        ::slotted([slot='placeholder']),
      :host(:not([respect-reduced-motion='false'])) .content.reveal {
        animation: none !important;
      }
    }
    @media print {
      .block {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      .block::after {
        display: none;
      }
    }
    @media (forced-colors: active) {
      .block {
        background-color: Canvas;
        border: var(--war-border-width, 1px) solid ButtonBorder;
        forced-color-adjust: none;
      }
      .shimmer {
        display: none !important;
      }
      :host([bordered]) .block {
        box-shadow: none;
      }
      ::slotted([slot='placeholder']) {
        background: Canvas;
        outline: var(--war-border-width, 1px) solid CanvasText;
      }
    }
    @media print {
      .block,
      .shimmer,
      ::slotted([slot='placeholder']) {
        animation: none !important;
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      .shimmer {
        display: none !important;
      }
      .block {
        opacity: 1;
      }
    }
`;
