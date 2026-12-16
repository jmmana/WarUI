import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/backdrop/features/status.js
var r = (e) => e;
function i(i, a) {
	let o = r(i), s = (Array.isArray(i.steps) ? [...i.steps] : typeof i.steps == "string" ? i.steps.split(",") : []).map((e) => String(e).trim()).filter(Boolean);
	if (!(i.loading || i.amount !== void 0 || i.eta !== void 0 && i.eta !== "" || i.showCount || i.message || i.skeleton || s.length > 0 || o.failed || o.succeeded) && !o.liveText) return t;
	let c = Math.min(Math.max(Math.floor(i.step) || 0, 0), s.length - 1), l = o.shownProgress;
	return e`<div part="status" data-failed=${o.failed ? "" : t}>
    ${i.skeleton ? e`<div part="skeleton" aria-hidden="true">
            ${Array.from({ length: Math.min(Math.max(Math.floor(i.skeletonLines) || 3, 1), 8) }, (t, r) => e`<span
                  class="line"
                  style=${n({ "inline-size": `${100 - r % 3 * 20}%` })}
                ></span>`)}
          </div>` : t}
    ${o.succeeded ? e`<slot name="success"
            ><span part="success" aria-hidden="true">&#10003;</span></slot
          >` : o.failed ? e`<slot name="error"
                ><span part="error"
                  ><bdi
                    >${i.errorMessage || a.t("backdropError")}</bdi
                  ></span
                ></slot
              ><button part="retry" type="button" @click=${() => i.retry()}>
                ${i.retryLabel || a.t("backdropRetry")}
              </button>` : i.loading ? e`<slot name="spinner"
                ><span part="spinner" aria-hidden="true"></span
              ></slot>` : t}
    ${i.message && !o.failed && !o.succeeded ? e`<slot name="message"
            ><span part="message"><bdi>${i.message}</bdi></span></slot
          >` : t}
    ${i.detail && !o.failed ? e`<span part="detail"><bdi>${i.detail}</bdi></span>` : t}
    ${i.eta !== void 0 && i.eta !== "" && !o.failed ? e`<span part="eta">${a.eta()}</span>` : t}
    ${i.amount !== void 0 && Number.isFinite(i.amount) ? e`<span part="amount">${a.quantity()}</span>` : t}
    ${i.showCount && o.pendingCount > 0 ? e`<span part="pending">${a.pending(o.pendingCount)}</span>` : t}
    ${l !== void 0 && !o.failed ? e`<span
            part="progress"
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${l}
            ><span
              part="progress-fill"
              style=${n({ "inline-size": `${l}%` })}
            ></span
            ><span class="value">${a.num(l, !0)}</span></span
          >` : t}
    ${s.length ? e`<ol part="steps">
            ${s.map((n, r) => e`<li
                  aria-current=${r === c ? "step" : t}
                  data-done=${r < c ? "" : t}
                  title=${a.short(n) === n ? t : n}
                >
                  <bdi>${a.short(n)}</bdi>
                </li>`)}
          </ol>` : t}
    ${o.canCancel && !o.failed && !o.succeeded ? e`<button part="cancel" type="button" @click=${a.onCancel}>
            ${i.cancelLabel || a.t("backdropCancel")}
          </button>` : t}
    <span part="live" class="sr" role="status" aria-live="polite"
      >${o.liveText}</span
    >
  </div>`;
}
export { i as render };
