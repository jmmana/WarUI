import "./warui-lit.mjs";
import { a as e, s as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-style-map.mjs";
// packages/components/dist/components/image-comparer/features/analysis.js
var i = (e) => e;
function a(e) {
	return e === "added" ? "var(--war-color-success, currentColor)" : e === "removed" ? "var(--war-color-danger, currentColor)" : e === "moved" ? "var(--war-color-info, currentColor)" : "var(--war-color-warning, currentColor)";
}
function o(t) {
	let o = i(t);
	return !o.changes || !t.detect ? n : o.changes.map((t) => e`<span
        class="heat change"
        part="change"
        data-kind=${t.kind}
        title=${t.kind}
        style=${r({
		left: `${t.x * 100}%`,
		top: `${t.y * 100}%`,
		width: `${t.width * 100}%`,
		height: `${t.height * 100}%`,
		borderColor: a(t.kind),
		background: "transparent"
	})}
        ><small aria-hidden="true">${t.kind}</small></span
      >`);
}
function s(r) {
	let a = i(r).hist;
	if (!r.showHistogram || !a) return n;
	let o = Math.max(1, ...a.before, ...a.after);
	return e`<figure part="histogram">
    <svg
      viewBox="0 0 64 24"
      role="img"
      aria-label="Brightness histogram, before and after"
    >
      ${["before", "after"].map((e) => t`${a[e].map((n, r) => t`<rect
                data-side=${e}
                x=${r * 2 + +(e === "after")}
                y=${24 - n / o * 24}
                width="1"
                height=${n / o * 24}
                fill=${e === "before" ? "var(--war-color-info, currentColor)" : "var(--war-color-warning, currentColor)"}
              />`)}`)}
    </svg>
    <figcaption>Blue before, orange after</figcaption>
  </figure>`;
}
function c(t) {
	let r = i(t);
	return t.sampleColor ? e`<div part="sample" role="status" aria-live="polite">
    ${r.samples ? e`before <code>${r.samples.before}</code> after
            <code>${r.samples.after}</code>
            <button
              type="button"
              @click=${() => void t.ownerDocument.defaultView?.navigator.clipboard?.writeText(`${r.samples.before} ${r.samples.after}`).catch(() => {})}
            >
              Copy
            </button>` : "Move the pointer over the picture."}
  </div>` : n;
}
function l(t) {
	let r = i(t);
	return e`${r.textChanges ? e`<p part="text-diff" aria-label="Text changes">
          ${r.textChanges.map((t) => t.kind === "same" ? e`${t.text} ` : t.kind === "added" ? e`<ins>${t.text}</ins> ` : e`<del>${t.text}</del> `)}
        </p>` : n}${t.diffSource?.score === void 0 ? n : e`<p part="server-score" role="status">
          Server diff: ${r.format(t.diffSource.score)}% equal
        </p>`}`;
}
function u(t, n) {
	return n === "changes" ? o(t) : e`
    ${s(t)} ${c(t)} ${l(t)}
  `;
}
export { u as render };
