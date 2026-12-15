import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/skeleton/features/unstyled.js
var t = e`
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
export { t as styles };
