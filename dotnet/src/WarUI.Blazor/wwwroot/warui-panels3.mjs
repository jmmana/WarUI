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
function i(r, i) {
	let a = n(r);
	return r.info ? e`<dl part="info">
    ${Object.entries({
		...i.alt ? { name: i.alt } : {},
		...i.date ? { date: a.format(new Date(i.date)) } : {},
		...i.tags ? { tags: i.tags.join(", ") } : {},
		...i.meta
	}).map(([t, n]) => e`<dt>${t}</dt>
          <dd>${a.isolate(n)}</dd>`)}
  </dl>` : t;
}
function a(n) {
	let r = n.permissions;
	if (!r && !n.shareInfo) return t;
	let i = n.shareInfo?.expires && new Date(n.shareInfo.expires) < /* @__PURE__ */ new Date(), a = r ? [
		"download",
		"print",
		"share",
		"edit"
	].filter((e) => r[e] === !1) : [];
	return e`<p part="permissions" id="permission-note" role="status">
    ${a.length ? `View only: ${a.join(", ")} off.` : "Full access."}
    ${n.shareInfo?.url ? e`<a href=${n.shareInfo.url}>${n.shareInfo.url}</a>` : t}
    ${n.shareInfo?.expires ? i ? " Link expired." : ` Link expires ${n.shareInfo.expires}.` : t}
  </p>`;
}
function o(r) {
	let i = n(r);
	return !r.metadataFields || !i.metadata ? t : e`<dl part="metadata" aria-label="Metadata">
    ${i.metadata.length ? i.metadata.map(([t, n]) => e`<dt>${t}</dt>
                <dd>${n}</dd>`) : e`<dd>No metadata</dd>`}
  </dl>`;
}
function s(r) {
	let i = n(r);
	return i.duplicateGroups ? e`<ul part="duplicates" aria-label="Similar images">
    ${i.duplicateGroups.length ? i.duplicateGroups.map((t) => e`<li>${t.length} similar: ${t.join(", ")}</li>`) : e`<li>No duplicates found</li>`}
  </ul>` : t;
}
function c(r) {
	let i = n(r);
	return r.diagnosticsPanel ? e`<details part="diagnostics">
    <summary>Diagnostics (local only)</summary>
    <pre>${JSON.stringify(i.diagnostics(), null, 1)}</pre>
  </details>` : t;
}
function l(l, u) {
	let d = n(l).current;
	return d ? u === "marks" ? l.editable ? r(l, d) : t : u === "info" ? i(l, d) : e`
    ${a(l)} ${o(l)}
    ${s(l)} ${c(l)}
  ` : t;
}
export { l as render };
