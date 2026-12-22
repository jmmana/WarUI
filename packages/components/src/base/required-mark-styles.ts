import { css } from 'lit';

/** The asterisk of a required field, left out of the accessible name. */
export const requiredLabelStyles = css`
  :host([required]) [part='label']::after {
    content: ' *' / '';
  }
`;

/** The same asterisk for a group, on its legend. */
export const requiredLegendStyles = css`
  :host([required]) [part='legend']::after {
    content: ' *' / '';
  }
`;
