/** Drops the default surface and shimmer styling. */
import { css } from 'lit';

export const styles = css`
  :host([unstyled]) .block {
    background: none;
    box-shadow: none;
    animation: none !important;
  }
  :host([unstyled]) .shimmer {
    display: none;
  }
  :host([unstyled]) ::slotted([slot='placeholder']) {
    background: none;
    animation: none !important;
  }
`;
