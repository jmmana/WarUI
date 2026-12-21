import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/backdrop/features/status.js
var r = (e) => e;
function i(e) {
	return (Array.isArray(e.steps) ? [...e.steps] : typeof e.steps == "string" ? e.steps.split(",") : []).map((e) => String(e).trim()).filter(Boolean);
}
function a(r) {
	if (!r.skeleton) return t;
	let i = Math.min(Math.max(Math.floor(r.skeletonLines) || 3, 1), 8);
	return e`<div part="skeleton" aria-hidden="true">
    ${Array.from({ length: i }, (t, r) => e`<span
          class="line"
          style=${n({ "inline-size": `${100 - r % 3 * 20}%` })}
        ></span>`)}
  </div>`;
}
function o(n, i) {
	let a = r(n);
	return a.succeeded ? e`<slot name="success"
      ><span part="success" aria-hidden="true">&#10003;</span></slot
    >` : a.failed ? e`<slot name="error"
        ><span part="error"
          ><bdi>${n.errorMessage || i.t("backdropError")}</bdi></span
        ></slot
      ><button part="retry" type="button" @click=${() => n.retry()}>
        ${n.retryLabel || i.t("backdropRetry")}
      </button>` : n.loading ? e`<slot name="spinner"
        ><span part="spinner" aria-hidden="true"></span
      ></slot>` : t;
}
function s(n, i) {
	let a = r(n);
	return e`${n.message && !a.failed && !a.succeeded ? e`<slot name="message"
          ><span part="message"><bdi>${n.message}</bdi></span></slot
        >` : t}
    ${n.detail && !a.failed ? e`<span part="detail"><bdi>${n.detail}</bdi></span>` : t}
    ${n.eta !== void 0 && n.eta !== "" && !a.failed ? e`<span part="eta">${i.eta()}</span>` : t}
    ${n.amount !== void 0 && Number.isFinite(n.amount) ? e`<span part="amount">${i.quantity()}</span>` : t}
    ${n.showCount && a.pendingCount > 0 ? e`<span part="pending">${i.pending(a.pendingCount)}</span>` : t}`;
}
function c(i, a) {
	let o = r(i), s = o.shownProgress;
	return s === void 0 || o.failed ? t : e`<span
    part="progress"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow=${s}
    ><span
      part="progress-fill"
      style=${n({ "inline-size": `${s}%` })}
    ></span
    ><span class="value">${a.num(s, !0)}</span></span
  >`;
}
function l(n, r, i) {
	if (!i.length) return t;
	let a = Math.min(Math.max(Math.floor(n.step) || 0, 0), i.length - 1);
	return e`<ol part="steps">
    ${i.map((n, i) => e`<li
          aria-current=${i === a ? "step" : t}
          data-done=${i < a ? "" : t}
          title=${r.short(n) === n ? t : n}
        >
          <bdi>${r.short(n)}</bdi>
        </li>`)}
  </ol>`;
}
function u(n, u) {
	let d = r(n), f = i(n);
	return !(n.loading || n.amount !== void 0 || n.eta !== void 0 && n.eta !== "" || n.showCount || n.message || n.skeleton || f.length > 0 || d.failed || d.succeeded) && !d.liveText ? t : e`<div part="status" data-failed=${d.failed ? "" : t}>
    ${a(n)} ${o(n, u)}
    ${s(n, u)} ${c(n, u)}
    ${l(n, u, f)}
    ${d.canCancel && !d.failed && !d.succeeded ? e`<button part="cancel" type="button" @click=${u.onCancel}>
            ${n.cancelLabel || u.t("backdropCancel")}
          </button>` : t}
    <span part="live" class="sr" role="status" aria-live="polite"
      >${d.liveText}</span
    >
  </div>`;
}
export { u as render };
