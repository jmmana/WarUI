import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-attributes.mjs";
import { t as i } from "./warui-button-content.mjs";
import { t as a } from "./warui-get-button-base.mjs";
// packages/components/dist/functions/misc/parse-button-shortcut.js
function o(e, t) {
	let n = e.split("+").map((e) => e.trim()).filter(Boolean), r = [], a = [];
	for (let e of n) {
		let n = e.toLowerCase();
		n === "mod" ? (r.push(t ? "⌘" : "Ctrl"), a.push(t ? "Meta" : "Control")) : (r.push(t && i[n] || e), a.push(n === "ctrl" ? "Control" : e));
	}
	return {
		keys: r,
		aria: a.join("+")
	};
}
// packages/components/dist/functions/misc/render-button-kbd.js
function s(e) {
	return e ? t`<span part="shortcut" aria-hidden="true"
        >${e.keys.map((e) => t`<kbd>${e}</kbd>`)}</span
      >` : n;
}
// packages/components/dist/components/button/features/shortcut.js
var c = e`
  @layer war.components {
    kbd {
      font: inherit;
      font-size: var(--war-font-size-xs);
      padding-inline: 0.25em;
      margin-inline-start: 0.125em;
      border: 1px solid currentcolor;
      border-radius: var(--war-radius-sm);
      pointer-events: none;
    }
    @media (forced-colors: active) {
      kbd {
        border-color: CanvasText;
      }
    }
  }
`;
function l(e) {
	return e.shortcut ? o(e.shortcut, /Mac|iPhone|iPad/u.test(e.ownerDocument.defaultView?.navigator.platform ?? "")) : void 0;
}
function u(e) {
	return s(l(e));
}
function d(e) {
	return { updated() {
		r(a(e), "aria-keyshortcuts", l(e)?.aria);
	} };
}
export { d as createController, l as getShortcut, u as render, c as styles };
