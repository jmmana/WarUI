import { css } from 'lit';

/** Slotted item, sticky, alignment and equalize styles of the stack. */
export const stackItemStyles = css`
      ::slotted(*) {
        max-inline-size: 100%;
      }
      ::slotted([data-war-sticky='start' i]),
      ::slotted([data-war-sticky='end' i]) {
        position: sticky;
        z-index: 1;
        background: var(--war-stack-sticky-background, Canvas);
      }
      ::slotted([data-war-sticky='start' i]) {
        inset-block-start: 0;
      }
      ::slotted([data-war-sticky='end' i]) {
        inset-block-end: 0;
      }
      :host([grow]) .base {
        min-block-size: 0;
      }
      ::slotted([data-war-empty]) {
        display: none;
      }
      ::slotted([data-war-align-self='start' i]) {
        align-self: flex-start;
      }
      ::slotted([data-war-align-self='center' i]) {
        align-self: center;
      }
      ::slotted([data-war-align-self='end' i]) {
        align-self: flex-end;
      }
      ::slotted([data-war-align-self='stretch' i]) {
        align-self: stretch;
      }
      ::slotted([data-war-align-self='baseline' i]) {
        align-self: baseline;
      }
      .equal-main ::slotted(*) {
        flex: 1 1 0%;
        min-inline-size: 0;
      }
      .equal-cross ::slotted(*) {
        align-self: stretch;
      }
      ::slotted(*) {
        unicode-bidi: isolate;
      }
      :host([data-war-no-isolate]) ::slotted(*) {
        unicode-bidi: normal;
      }
      .wrap ::slotted(*) {
        max-inline-size: 100%;
        overflow-wrap: anywhere;
      }
      ::slotted(:focus-visible) {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      .live {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
`;
