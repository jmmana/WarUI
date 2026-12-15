import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/document-viewer/features/fallback.js
var n = (e) => e;
function r(r) {
	let i = r.lastError;
	if (!i) return e``;
	let a = n(r);
	if (r.errorTemplate) return r.errorTemplate(a.templateContext());
	let o = a.lastFacts, s = [
		"unsupported-type",
		"too-large",
		"password",
		"decoder"
	].includes(i.code), c = a.lastBytes?.byteLength ?? 0, l = i.subtype?.startsWith("policy:") ? `policy ${i.subtype.slice(7)}` : a.message(i), u = r.fallback?.template;
	return s && u ? e`<div
      class="overlay error fallback"
      part="fallback"
      role="alert"
    >
      ${u({
		fileName: o.fileName || "Untitled",
		fileSize: c,
		format: o.format ?? "unknown",
		mimeType: o.mimeType,
		reason: l,
		download: () => r.download()
	})}
      <p class="error-code" data-code=${i.code} hidden>${i.code}</p>
    </div>` : e`<div
    class="overlay error ${s ? "fallback" : ""}"
    part="error"
    role="alert"
  >
    <p>${a.message(i)}</p>
    ${s ? e`<dl class="fallback-facts">
            <dt>File</dt>
            <dd class="fact-name">${o.fileName || "Untitled"}</dd>
            <dt>Size</dt>
            <dd class="fact-size">${c} bytes</dd>
            <dt>Type</dt>
            <dd class="fact-type">${o.format ?? "unknown"}</dd>
            <dt>Reason</dt>
            <dd class="fact-reason">${l}</dd>
          </dl>` : t}
    <p class="error-code" data-code=${i.code}>
      ${i.code}${i.status ? ` ${i.status}` : ""}${i.subtype ? ` / ${i.subtype}` : ""}
    </p>
    ${s && a.lastBytes && r.fallback?.showDownload !== !1 ? e`<button
            type="button"
            data-action="download"
            @click=${() => r.download()}
          >
            Download
          </button>` : t}
    <button
      type="button"
      data-action="retry"
      @click=${() => void r.reload().catch(() => void 0)}
    >
      Retry
    </button>
  </div>`;
}
export { r as render };
