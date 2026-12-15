import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/button/features/unstyled.js
var t = e`
  @layer war.components {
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
