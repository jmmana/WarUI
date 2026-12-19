import { css } from 'lit';

/** Styles (states) for WarCollapse. */
export const COLLAPSE_STATES_STYLES = css`
      @media print {
        :host([print-expand]) [part='panel'][hidden] {
          display: block;
        }
        :host([print-expand]) [part='panel'] {
          max-block-size: none;
          overflow: visible;
        }
        :host([print-expand]) [part='panel'][data-preview] [part='content'] {
          display: block;
        }
        :host([print-expand]) [part='actions'] {
          display: none;
        }
      }
      @media (forced-colors: active) {
        [part='header'] {
          border-color: ButtonText;
        }
        button:focus-visible {
          outline: 2px solid Highlight;
        }
        button:disabled {
          color: GrayText;
          border-color: GrayText;
        }
        [part='panel'],
        [part='tooltip'],
        [part='alternative'] {
          border-color: CanvasText;
        }
        [part='panel'] {
          border-inline-start-color: CanvasText;
        }
      }
`;
