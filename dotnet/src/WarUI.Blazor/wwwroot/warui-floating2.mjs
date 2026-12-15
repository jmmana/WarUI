import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/button-group/features/floating.js
var t = e`
  :host([floating]) {
    padding: var(--war-button-group-padding-block, var(--war-space-xs));
    border-radius: var(--war-button-group-radius, var(--war-radius-md));
    background: var(--war-button-group-surface, var(--war-color-surface));
    box-shadow: var(
      --war-button-group-floating-shadow,
      var(--war-button-group-shadow, var(--war-elevation-md))
    );
  }
`;
export { t as styles };
