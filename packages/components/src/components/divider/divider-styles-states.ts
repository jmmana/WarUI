import { css } from 'lit';

/** Styles (states) for WarDivider. */
export const DIVIDER_STATES_STYLES = css`
      @media print {
        :host([draw-in]) [part='line'] {
          clip-path: none;
        }
        :host([for='section']) {
          break-inside: avoid;
          break-after: avoid;
        }
        :host([resizable])::after {
          display: none;
        }
      }
`;
