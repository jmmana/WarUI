import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/markdown-editor/features/help.js
var t = {
	modeSource: "Source mode",
	modeWysiwyg: "Rich mode",
	modeSplit: "Split mode",
	modePreview: "Preview mode",
	focusSource: "Focus source",
	focusPreview: "Focus preview",
	undo: "Undo",
	redo: "Redo",
	help: "Show shortcuts"
};
function n(n, r, i, a) {
	return e`<dl class="help" part="help" role="region" aria-label=${a}>
    ${Object.entries(r).map(([n, r]) => e`<dt>${t[n] ?? n}</dt>
          <dd><kbd>${i(r)}</kbd></dd>`)}
  </dl>`;
}
export { n as render };
