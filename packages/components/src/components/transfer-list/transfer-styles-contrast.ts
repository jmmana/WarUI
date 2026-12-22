import { css } from 'lit';

/** CSS rules for contrast of the transfer list. */
export const transferStylesContrast = css`
    @media (forced-colors: active) {
      .item[aria-selected='true'] {
        forced-color-adjust: none;
        border-inline-start: 6px solid ButtonText;
        text-decoration: underline;
      }
      .item:focus-visible,
      .button:focus-visible {
        outline-color: Highlight;
      }
      .button {
        border: 2px solid ButtonText;
      }
    }
    :host([prefers-contrast='more']) .item,
    :host([prefers-contrast='more']) .button,
    :host([prefers-contrast='more']) .pane {
      border-width: var(--war-transfer-hc-border-width, 2px);
      border-style: solid;
      border-color: var(--war-transfer-hc-border, var(--_text));
    }
    @media (prefers-contrast: more) {
      :host([prefers-contrast='auto']) .pane,
      :host([prefers-contrast='auto']) .button {
        border-width: var(--war-transfer-hc-border-width, 2px);
      }
    }
`;
