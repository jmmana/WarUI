import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { i as n } from "./warui-image-tools.mjs";
// packages/components/dist/components/image-comparer/features/panels.js
var r = (e) => e;
function i(i, a) {
	let o = r(i);
	if (a === "review") {
		let n = i.pairs[i.index];
		return !i.review || !n ? t : e`<div class="bar" part="review">
      <button type="button" @click=${() => o.decide("approved")}>
        ${o.text("comparerApprove")}
      </button>
      <button type="button" @click=${() => o.decide("rejected")}>
        ${o.text("comparerReject")}
      </button>
      <span>${n.name} ${n.status ?? ""}</span>
    </div>`;
	}
	if (a === "thumbs") return i.thumbnails ? e`<div class="thumbs" part="thumbs">
      ${i.pairs.map((t, n) => e`<button
            type="button"
            aria-current=${n === i.index}
            aria-label=${t.name ?? String(n + 1)}
            @click=${() => o.go(n)}
          >
            <img src=${t.after} alt="" loading="lazy" />
          </button>`)}
    </div>` : t;
	let s = o.metadata, c = (t) => n(t, [], !1).map(([t, n]) => e`<dt>${t}</dt>
          <dd>${n}</dd>`);
	return e`
    ${i.showMetadata && s ? e`<div part="metadata">
            ${["before", "after"].map((t) => e`<dl aria-label=${o.name(t)}>${c(s[t])}</dl>`)}
          </div>` : t}
    ${i.diagnosticsPanel ? e`<details part="diagnostics">
            <summary>Diagnostics (local only)</summary>
            <pre>${JSON.stringify(o.diagnostics(), null, 1)}</pre>
          </details>` : t}
  `;
}
export { i as render };
