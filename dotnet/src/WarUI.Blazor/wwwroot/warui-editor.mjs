import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/image-viewer/features/editor.js
var n = (e) => e;
function r(r) {
	if (!r.editor || r.permissions?.edit === !1) return t;
	let i = n(r), a = i.current;
	return a ? e`<form
    part="editor"
    aria-label="Edit image"
    @submit=${(e) => {
		e.preventDefault(), i.editImage();
	}}
  >
    <label
      >Ratio
      <select
        @change=${(e) => r.cropRatio = e.target.value}
      >
        ${[
		"1",
		"4/3",
		"16/9",
		"3/4"
	].map((t) => e`<option value=${t} ?selected=${t === r.cropRatio}>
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
        .value=${String(r.straighten)}
        @input=${(e) => r.straighten = Number(e.target.value)}
      />
    </label>
    <button type="submit">Save as new image</button>
    ${i.edited ? e`<img
            part="edited"
            src=${i.edited.url}
            alt="Edited ${a.alt ?? ""} ${i.edited.width} by ${i.edited.height}"
          />` : t}
  </form>` : t;
}
export { r as render };
