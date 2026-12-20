import { css } from 'lit';

/** Container, header, footer, print and forced-colors styles of the stack. */
export const stackContainerStyles = css`
      .container {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-inline-size: 0;
        min-block-size: 0;
        box-sizing: border-box;
        row-gap: var(--stac-section-gap, 0);
        padding-block: var(--stac-pad-block, var(--war-stac-padding, 0));
        padding-inline: var(--stac-pad-inline, var(--war-stac-padding, 0));
        border-radius: var(--stac-radius, var(--war-stac-radius, 0));
      }
      .container.surface {
        background: var(--war-stac-surface-bg, var(--stac-surface));
      }
      .container.bordered {
        border: var(--war-stac-border-width, var(--war-border-width, 1px)) solid
          var(--war-stac-border-color, var(--stac-border));
      }
      .container.unstyled {
        background: none;
        border-color: transparent;
      }
      .header,
      .footer {
        min-inline-size: 0;
      }
      .header[hidden],
      .footer[hidden] {
        display: none;
      }
      *:focus-visible {
        outline-color: var(--war-stac-focus-color, var(--stac-focus));
      }
      :host([unstyled]) .rule {
        background-color: transparent;
        background-image: none;
      }
      @media print {
        :host {
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        :host(:not([unstyled])) {
          color: CanvasText;
        }
        .container.surface:not(.unstyled) {
          background: none;
        }
        .container.bordered:not(.unstyled) {
          border-color: CanvasText;
        }
        .container,
        .base {
          overflow: visible;
        }
        ::slotted(*) {
          break-inside: avoid;
        }
      }
      @media (forced-colors: active) {
        .container.bordered:not(.unstyled) {
          border-color: CanvasText;
        }
        .rule {
          background-color: CanvasText;
        }
      }
`;
