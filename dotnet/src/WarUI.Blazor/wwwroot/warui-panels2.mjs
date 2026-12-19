import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { a as n } from "./warui-image-tools.mjs";
// packages/components/dist/components/image-comparer/features/panels.js
var r = (e) => e;
function i(n) {
	let i = r(n), a = n.pairs[n.index];
	return !n.review || !a ? t : e`<div class="bar" part="review">
    <button type="button" @click=${() => i.decide("approved")}>
      ${i.text("comparerApprove")}
    </button>
    <button type="button" @click=${() => i.decide("rejected")}>
      ${i.text("comparerReject")}
    </button>
    <span>${a.name} ${a.status ?? ""}</span>
  </div>`;
}
function a(n) {
	let i = r(n);
	return n.thumbnails ? e`<div class="thumbs" part="thumbs">
    ${n.pairs.map((t, r) => e`<button
          type="button"
          aria-current=${r === n.index}
          aria-label=${t.name ?? String(r + 1)}
          @click=${() => i.go(r)}
        >
          <img src=${t.after} alt="" loading="lazy" />
        </button>`)}
  </div>` : t;
}
function o(i) {
	let a = r(i), o = a.metadata;
	if (!i.showMetadata || !o) return t;
	let s = (t) => n(t, [], !1).map(([t, n]) => e`<dt>${t}</dt>
          <dd>${n}</dd>`);
	return e`<div part="metadata">
    ${["before", "after"].map((t) => e`<dl aria-label=${a.name(t)}>${s(o[t])}</dl>`)}
  </div>`;
}
function s(n) {
	let i = r(n);
	return n.diagnosticsPanel ? e`<details part="diagnostics">
    <summary>Diagnostics (local only)</summary>
    <pre>${JSON.stringify(i.diagnostics(), null, 1)}</pre>
  </details>` : t;
}
function c(t, n) {
	return n === "review" ? i(t) : n === "thumbs" ? a(t) : e`${o(t)} ${s(t)}`;
}
export { c as render };
