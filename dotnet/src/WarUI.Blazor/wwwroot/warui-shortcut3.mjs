import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { i as n, n as r } from "./warui-dropdown-model.mjs";
// packages/components/dist/components/split-button/features/shortcut.js
var i = (e) => e.platformOverride ? e.platformOverride === "mac" : /Mac|iPhone|iPad/.test(navigator.platform);
function a(e, t) {
	return !!e.primaryShortcut && r(t, e.primaryShortcut, i(e));
}
function o(r) {
	return r.showShortcut && r.primaryShortcut ? e`<kbd part="shortcut"
        >${n(r.primaryShortcut, i(r), r.keyNames)}</kbd
      >` : t;
}
export { a as matches, o as render };
