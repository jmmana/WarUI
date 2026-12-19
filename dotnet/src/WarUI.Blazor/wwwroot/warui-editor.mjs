import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/image-viewer/features/editor.js
var n = (e) => e;
function r(n, r) {
	return n.edited ? e`<img
        part="edited"
        src=${n.edited.url}
        alt="Edited ${r.alt ?? ""} ${n.edited.width} by ${n.edited.height}"
      />` : t;
}
function i(i) {
	if (!i.editor || i.permissions?.edit === !1) return t;
	let a = n(i), o = a.current;
	return o ? e`<form
    part="editor"
    aria-label="Edit image"
    @submit=${(e) => {
		e.preventDefault(), a.editImage();
	}}
  >
    <label
      >Ratio
      <select
        @change=${(e) => i.cropRatio = e.target.value}
      >
        ${[
		"1",
		"4/3",
		"16/9",
		"3/4"
	].map((t) => e`<option value=${t} ?selected=${t === i.cropRatio}>
              ${t}
            </option>`)}
      </select></label
    >
    <label
      >Straighten
      <input
        type="range"
        min="-15"
        max="15"
        step="0.5"
        .value=${String(i.straighten)}
        @input=${(e) => i.straighten = Number(e.target.value)}
      />
    </label>
    <button type="submit">Save as new image</button>
    ${r(a, o)}
  </form>` : t;
}
export { i as render };
