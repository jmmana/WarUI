import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/toggle-button/features/shortcut.js
var r = e`
  [part='shortcut'] {
    flex: none;
    opacity: 0.7;
    font-size: 0.8em;
    font-family: var(--war-font-family-mono, monospace);
    display: inline-flex;
    align-items: center;
    align-self: center;
  }
`;
function i(e) {
	return e.shortcut ? t`<span part="shortcut" aria-hidden="true">${e.shortcut}</span>` : n;
}
export { i as render, r as styles };
