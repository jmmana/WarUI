import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/cascading-select/features/variant.js
var t = e`
  :host([variant='filled']) .field {
    background: color-mix(in srgb, var(--_text) 6%, var(--_surface));
  }
  :host([variant='borderless']) .field {
    border-color: transparent;
  }
  :host([variant='underlined']) .field {
    border-radius: 0;
    border-width: 0 0 1px;
  }
`;
export { t as styles };
