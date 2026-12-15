import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/button-group/features/sticky.js
var t = e`
  :host([sticky='top']),
  :host([sticky='bottom']) {
    position: sticky;
    z-index: 1;
    background: var(--war-button-group-surface, var(--war-color-surface));
  }
  :host([sticky='top']) {
    inset-block-start: var(--war-button-group-offset, 0);
  }
  :host([sticky='bottom']) {
    inset-block-end: var(--war-button-group-offset, 0);
  }
`;
export { t as styles };
