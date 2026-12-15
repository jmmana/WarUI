import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/button/features/appearance.js
var t = e`
  @layer war.components {
    :host([forced-colors]) [part='base'] {
      background-color: ButtonFace;
      background-image: none;
      color: ButtonText;
      border: var(--war-button-border-width, 1px) solid ButtonText;
      box-shadow: none;
    }

    :host([forced-colors]) [part='base'][data-dashed] {
      border-style: dashed;
    }

    :host([forced-colors]) [part='base'][data-variant='link'] {
      background-color: transparent;
      border-color: transparent;
      color: LinkText;
    }

    :host([forced-colors]) [part='base'][aria-pressed='true'] {
      background-color: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    :host([forced-colors])
      [part='base'][aria-disabled='true']:not([aria-busy='true']) {
      background-color: ButtonFace;
      color: GrayText;
      border-color: GrayText;
    }

    :host([forced-colors]) [part='base']:focus-visible,
    :host([forced-colors]) [part='base'][data-forced-state='focus'] {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }

    :host([unstyled]) [part] {
      all: revert;
    }

    :host([unstyled]) [part='base']:focus-visible {
      outline: var(--war-focus-ring-width, 2px) solid currentcolor;
    }

    :host([unstyled]:not([keep-focus-ring])) [part='base']:focus-visible {
      outline: revert;
    }
  }
`;
export { t as styles };
