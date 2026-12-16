import "./warui-lit.mjs";
import { a as e, s as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-style-map.mjs";
// packages/components/dist/components/image-comparer/features/analysis.js
var i = (e) => e;
function a(a, o) {
	let s = i(a);
	return o === "changes" ? !s.changes || !a.detect ? n : s.changes.map((t) => e`<span
          class="heat change"
          part="change"
          data-kind=${t.kind}
          title=${t.kind}
          style=${r({
		left: `${t.x * 100}%`,
		top: `${t.y * 100}%`,
		width: `${t.width * 100}%`,
		height: `${t.height * 100}%`,
		borderColor: t.kind === "added" ? "var(--war-color-success, currentColor)" : t.kind === "removed" ? "var(--war-color-danger, currentColor)" : t.kind === "moved" ? "var(--war-color-info, currentColor)" : "var(--war-color-warning, currentColor)",
		background: "transparent"
	})}
          ><small aria-hidden="true">${t.kind}</small></span
        >`) : e`
    ${a.showHistogram && s.hist ? e`<figure part="histogram">
            <svg
              viewBox="0 0 64 24"
              role="img"
              aria-label="Brightness histogram, before and after"
            >
              ${["before", "after"].map((e) => {
		let n = s.hist[e], r = Math.max(1, ...s.hist.before, ...s.hist.after);
		return t`${n.map((n, i) => t`<rect
                      data-side=${e}
                      x=${i * 2 + +(e === "after")}
                      y=${24 - n / r * 24}
                      width="1"
                      height=${n / r * 24}
                      fill=${e === "before" ? "var(--war-color-info, currentColor)" : "var(--war-color-warning, currentColor)"}
                    />`)}`;
	})}
            </svg>
            <figcaption>Blue before, orange after</figcaption>
          </figure>` : n}
    ${a.sampleColor ? e`<div part="sample" role="status" aria-live="polite">
            ${s.samples ? e`before <code>${s.samples.before}</code> after
                    <code>${s.samples.after}</code>
                    <button
                      type="button"
                      @click=${() => void a.ownerDocument.defaultView?.navigator.clipboard?.writeText(`${s.samples.before} ${s.samples.after}`).catch(() => {})}
                    >
                      Copy
                    </button>` : "Move the pointer over the picture."}
          </div>` : n}
    ${s.textChanges ? e`<p part="text-diff" aria-label="Text changes">
            ${s.textChanges.map((t) => t.kind === "same" ? e`${t.text} ` : t.kind === "added" ? e`<ins>${t.text}</ins> ` : e`<del>${t.text}</del> `)}
          </p>` : n}
    ${a.diffSource?.score === void 0 ? n : e`<p part="server-score" role="status">
            Server diff: ${s.format(a.diffSource.score)}% equal
          </p>`}
  `;
}
export { a as render };
