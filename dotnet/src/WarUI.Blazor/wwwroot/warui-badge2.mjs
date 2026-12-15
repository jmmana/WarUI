import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/tri-state-checkbox/features/badge.js
var r = e`
  [part='badge'] {
    margin-inline-start: 0.5em;
    padding: 0 0.4em;
    border: 1px solid currentColor;
    border-radius: 1em;
    font-size: 0.75em;
  }
`;
function i(e, r) {
	return e.showStateBadge ? t`<span part="badge">${r}</span>` : n;
}
export { i as render, r as styles };
