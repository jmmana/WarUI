import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/image-viewer/features/panels.js
var n = (e) => e;
function r(t, r) {
	let i = n(t), a = t.marks[r.src] ?? {};
	return e`<div class="marks" part="marks">
    <button
      type="button"
      aria-pressed=${!!a.selected}
      @click=${() => i.mark({ selected: !a.selected })}
    >
      ${i.text("viewerSelect")}
    </button>
    <button
      type="button"
      aria-pressed=${!!a.favorite}
      @click=${() => i.mark({ favorite: !a.favorite })}
    >
      ${i.text("viewerFavorite")}
    </button>
    ${[
		1,
		2,
		3,
		4,
		5
	].map((t) => e`<button
          type="button"
          aria-label=${i.text("viewerRate", { value: t })}
          @click=${() => i.mark({ rating: t })}
        >
          ${t <= (a.rating ?? 0) ? "★" : "☆"}
        </button>`)}
    <button type="button" @click=${() => i.mark({ deleted: !0 })}>
      ${i.text("viewerDelete")}
    </button>
    <input
      part="comment"
      aria-label=${i.text("viewerComment")}
      placeholder=${i.text("viewerComment")}
      @change=${(e) => {
		let t = e.target;
		t.value && i.mark({ comments: [...a.comments ?? [], t.value] }), t.value = "";
	}}
    />
    ${(a.comments ?? []).map((t) => e`<q>${i.isolate(t)}</q>`)}
  </div>`;
}
function i(i, a) {
	let o = n(i), s = o.current;
	if (!s) return t;
	if (a === "marks") return i.editable ? r(i, s) : t;
	if (a === "info") return i.info ? e`<dl part="info">
      ${Object.entries({
		...s.alt ? { name: s.alt } : {},
		...s.date ? { date: o.format(new Date(s.date)) } : {},
		...s.tags ? { tags: s.tags.join(", ") } : {},
		...s.meta
	}).map(([t, n]) => e`<dt>${t}</dt>
            <dd>${o.isolate(n)}</dd>`)}
    </dl>` : t;
	let c = i.permissions, l = i.shareInfo?.expires && new Date(i.shareInfo.expires) < /* @__PURE__ */ new Date(), u = c ? [
		"download",
		"print",
		"share",
		"edit"
	].filter((e) => c[e] === !1) : [];
	return e`
    ${c || i.shareInfo ? e`<p part="permissions" id="permission-note" role="status">
            ${u.length ? `View only: ${u.join(", ")} off.` : "Full access."}
            ${i.shareInfo?.url ? e`<a href=${i.shareInfo.url}>${i.shareInfo.url}</a>` : t}
            ${i.shareInfo?.expires ? l ? " Link expired." : ` Link expires ${i.shareInfo.expires}.` : t}
          </p>` : t}
    ${i.metadataFields && o.metadata ? e`<dl part="metadata" aria-label="Metadata">
            ${o.metadata.length ? o.metadata.map(([t, n]) => e`<dt>${t}</dt>
                        <dd>${n}</dd>`) : e`<dd>No metadata</dd>`}
          </dl>` : t}
    ${o.duplicateGroups ? e`<ul part="duplicates" aria-label="Similar images">
            ${o.duplicateGroups.length ? o.duplicateGroups.map((t) => e`<li>${t.length} similar: ${t.join(", ")}</li>`) : e`<li>No duplicates found</li>`}
          </ul>` : t}
    ${i.diagnosticsPanel ? e`<details part="diagnostics">
            <summary>Diagnostics (local only)</summary>
            <pre>${JSON.stringify(o.diagnostics(), null, 1)}</pre>
          </details>` : t}
  `;
}
export { i as render };
