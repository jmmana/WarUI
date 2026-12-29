/** Isolation of values, revealed controls and custom carets. */
import { css } from 'lit';

export const bidiStyles = css`
  .chevron.custom::before {
    content: none;
  }
  .chevron.custom:dir(rtl)[data-mirror='true']:not([data-open='true']) {
    scale: -1 1;
  }
  [part='value'],
  .label,
  .heading,
  .summary,
  .controls {
    unicode-bidi: isolate;
  }
  :host([data-bidi='off']) :is([part='value'], .label, .heading, .summary) {
    unicode-bidi: normal;
  }
  .controls {
    display: block;
    color: var(--war-color-text-muted, GrayText);
  }
  .picker war-date-picker::part(label) {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;
