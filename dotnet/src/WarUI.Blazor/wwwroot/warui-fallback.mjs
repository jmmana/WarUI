import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/document-viewer/features/fallback.js
var n = (e) => e;
function r(t, n, r, i, a, o) {
	return e`<div
      class="overlay error fallback"
      part="fallback"
      role="alert"
    >
      ${n({
		fileName: r.fileName || "Untitled",
		fileSize: i,
		format: r.format ?? "unknown",
		mimeType: r.mimeType,
		reason: a,
		download: () => t.download()
	})}
      <p class="error-code" data-code=${o} hidden>${o}</p>
    </div>`;
}
function i(n, r, i, a) {
	return n ? e`<dl class="fallback-facts">
            <dt>File</dt>
            <dd class="fact-name">${r.fileName || "Untitled"}</dd>
            <dt>Size</dt>
            <dd class="fact-size">${i} bytes</dd>
            <dt>Type</dt>
            <dd class="fact-type">${r.format ?? "unknown"}</dd>
            <dt>Reason</dt>
            <dd class="fact-reason">${a}</dd>
          </dl>` : t;
}
function a(a) {
	let o = a.lastError;
	if (!o) return e``;
	let s = n(a);
	if (a.errorTemplate) return a.errorTemplate(s.templateContext());
	let c = s.lastFacts, l = [
		"unsupported-type",
		"too-large",
		"password",
		"decoder"
	].includes(o.code), u = s.lastBytes?.byteLength ?? 0, d = o.subtype?.startsWith("policy:") ? `policy ${o.subtype.slice(7)}` : s.message(o), f = a.fallback?.template;
	return l && f ? r(a, f, c, u, d, o.code) : e`<div
    class="overlay error ${l ? "fallback" : ""}"
    part="error"
    role="alert"
  >
    <p>${s.message(o)}</p>
    ${i(l, c, u, d)}
    <p class="error-code" data-code=${o.code}>
      ${o.code}${o.status ? ` ${o.status}` : ""}${o.subtype ? ` / ${o.subtype}` : ""}
    </p>
    ${l && s.lastBytes && a.fallback?.showDownload !== !1 ? e`<button
            type="button"
            data-action="download"
            @click=${() => a.download()}
          >
            Download
          </button>` : t}
    <button
      type="button"
      data-action="retry"
      @click=${() => void a.reload().catch(() => void 0)}
    >
      Retry
    </button>
  </div>`;
}
export { a as render };
