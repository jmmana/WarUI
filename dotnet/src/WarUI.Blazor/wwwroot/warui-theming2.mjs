import { i as e } from "./warui-palettes.mjs";
import { r as t } from "./warui-lit.mjs";
import { t as n } from "./warui-modal-brand.mjs";
// packages/components/dist/components/modal/features/theming.js
var r = t`
  dialog[data-density='compact'] {
    --war-modal-padding: var(--war-space-sm);
    --war-modal-target: 1.75rem;
  }
  dialog[data-density='comfortable'] {
    --war-modal-padding: calc(var(--war-space-md) * 1.5);
    --war-modal-target: 2.75rem;
  }
  :host([theme='high-contrast']) dialog {
    background: Canvas;
    color: CanvasText;
    border: 3px solid CanvasText;
  }
  :host([theme='high-contrast']) :is(p, .hint) {
    color: CanvasText;
  }
`;
function i(e) {
	try {
		e.brand && n(e, { color: e.brand });
	} catch (t) {
		e.emit("error", { error: t });
	}
}
function a(t) {
	if (!t.palette) return [];
	let n = t.palette === "categorical" ? "okabe-ito" : t.palette === "diverging" ? "orange-blue" : "blues";
	return e[n].colors.map((e, t) => [`--war-palette-${t + 1}`, e]);
}
export { i as applyBrand, a as paletteVars, r as styles };
