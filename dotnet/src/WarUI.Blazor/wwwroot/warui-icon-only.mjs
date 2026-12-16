import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/button/features/icon-only.js
var t = e`
  @layer war.components {
    :host([icon-only]) [part='base'] {
      min-inline-size: max(
        24px,
        var(--war-button-min-height, var(--war-control-block-size))
      );
      padding-inline: var(--war-space-xs);
    }
  }
`;
export { t as styles };
