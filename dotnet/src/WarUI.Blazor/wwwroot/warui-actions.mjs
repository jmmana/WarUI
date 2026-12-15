import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/alert/actions.js
var n = /^(ar|he|fa|ur)\b|^(en-GB-mac)$/i;
function r(e, t) {
	let r = e.primaryAction ? [{
		...e.primaryAction,
		primary: !0
	}] : [], i = [...e.undoAction ? [{
		...e.undoAction,
		undo: !0
	}] : [], ...e.secondaryActions ?? []].map((e) => ({
		...e,
		primary: !1
	}));
	return e.actionOrder === "primary-last" || e.actionOrder === "auto" && n.test(t) ? [...i, ...r] : [...r, ...i];
}
function i(e, t) {
	if (!(t > 0) || e.length <= t) return [e, []];
	let n = t - +!!e.some((e) => e.primary), r = [], i = [];
	for (let t of e) t.primary || n-- > 0 ? r.push(t) : i.push(t);
	return [r, i];
}
function a(n, r) {
	let i = r.disabled(n), a = r.loading(n), o = n.destructive ? "destructive" : n.undo ? "undo" : n.primary ? "primary" : "secondary", s = e`${a ? e`<span part="spinner" aria-hidden="true"></span>` : t}${n.label}${n.shortcut ? e`<kbd aria-hidden="true">${n.shortcut}</kbd>` : t}`;
	return n.href && !i ? e`<a
        part="action action-link"
        data-id=${n.id}
        data-kind=${o}
        data-testid=${r.testId(`action-${n.id}`) ?? t}
        href=${n.href}
        @click=${(e) => r.run(n, e)}
        >${s}</a
      >` : e`<button
        type="button"
        part="action"
        data-id=${n.id}
        data-kind=${o}
        data-testid=${r.testId(`action-${n.id}`) ?? t}
        ?disabled=${i}
        aria-busy=${a ? "true" : t}
        aria-keyshortcuts=${n.shortcut ?? t}
        @click=${(e) => r.run(n, e)}
      >
        ${s}
      </button>`;
}
function o(n, r) {
	let i = [];
	for (let e of n) {
		let t = e.group ?? "", n = i.at(-1);
		n && n[0] === t ? n[1].push(e) : i.push([t, [e]]);
	}
	return i.map(([n, i]) => e`<span
        part="action-group"
        role=${n ? "group" : t}
        aria-label=${n || t}
        >${i.map((e) => a(e, r))}</span
      >`);
}
function s(e) {
	let t = {};
	for (let n of Array.from(e.querySelectorAll("input"))) t[n.name] = n.type === "checkbox" ? String(n.checked) : n.value;
	return t;
}
// packages/components/dist/components/alert/features/actions.js
var c = /* @__PURE__ */ new WeakMap(), l = (e) => e;
function u(e, t) {
	let n = l(e);
	return n.busy || n.actionsDisabled || !!t.disabled || !!n.actionDisabled?.includes(t.id) || n.expiredActions.includes(t.id) || d(e, t);
}
function d(e, t) {
	return !!(t.loading || e.actionLoading?.includes(t.id));
}
function f(e, t) {
	let n = l(e);
	n.confirming = void 0, n.overflowOpen = !1;
	let r = { actionId: t.id }, i = n.emit("action", r, { cancelable: !0 });
	if (n.actionCallback?.(t.id), t.undo && (n.emit("undo", r), n.undoCallback?.(t.id)), i && n.updateOnAction && t.result) {
		let { severity: e, heading: r, description: i } = t.result;
		e && (n.severity = e), r !== void 0 && (n.heading = r), i !== void 0 && (n.description = i);
	}
}
function p(e) {
	let t = l(e);
	return {
		disabled: (t) => u(e, t),
		loading: (t) => d(e, t),
		testId: (e) => t.partTestId(e),
		run: (n, r) => {
			u(e, n) ? r.preventDefault() : n.destructive && t.confirmDestructive ? (r.preventDefault(), t.confirming = n, t.updateComplete.then(() => t.renderRoot.querySelector("[part=\"confirm\"] button")?.focus())) : f(e, n);
		}
	};
}
function m(e) {
	let t = l(e), n = c.get(e);
	n || c.set(e, n = /* @__PURE__ */ new Map());
	for (let e of [
		t.undoAction,
		t.primaryAction,
		...t.secondaryActions ?? []
	]) e?.expiresIn && !n.has(e.id) && n.set(e.id, setTimeout(() => {
		t.expiredActions = [...t.expiredActions, e.id];
	}, e.expiresIn));
}
function h(e) {
	let t = c.get(e);
	for (let e of t?.values() ?? []) clearTimeout(e);
	t?.clear();
}
function g(e, t) {
	let n = r(e, l(e).locale).find((e) => e.shortcut?.toLowerCase() === t.key.toLowerCase());
	n && !u(e, n) && (t.preventDefault(), p(e).run(n, t));
}
function _(n) {
	let a = l(n), c = r(n, a.locale);
	if (!c.length && !a.formControls?.length) return t;
	let [u, d] = i(c, a.maxVisibleActions), m = p(n);
	return e`${c.length ? e`<div part="action-list">
          ${o(u, m)}${d.length ? e`<button
                    type="button"
                    part="more"
                    aria-expanded=${String(a.overflowOpen)}
                    @click=${() => {
		a.overflowOpen = !a.overflowOpen;
	}}
                  >
                    ${a.localize.message("alertActions")}</button
                  >${a.overflowOpen ? e`<span part="overflow"
                          >${o(d, m)}</span
                        >` : t}` : t}
        </div>` : t}${a.confirming ? e`<div part="confirm" role="group" aria-label=${a.confirming.label}>
          <span>${a.confirming.label}?</span>
          <button
            type="button"
            part="action"
            data-kind="destructive"
            data-id="confirm"
            @click=${() => f(n, a.confirming)}
          >
            ${a.localize.message("alertConfirm")}
          </button>
          <button
            type="button"
            part="action"
            data-id="cancel"
            @click=${() => {
		a.confirming = void 0;
	}}
          >
            ${a.localize.message("alertCancel")}
          </button>
        </div>` : t}${a.formControls?.length ? e`<form
          part="form"
          @submit=${(e) => {
		e.preventDefault(), a.emit("form-submit", { values: s(e.currentTarget) });
	}}
        >
          ${a.formControls.map((t) => e`<label
                >${t.label}
                <input
                  name=${t.name}
                  type=${t.type ?? "text"}
                  value=${t.value ?? ""}
                  ?required=${t.required}
                  ?disabled=${a.busy || a.actionsDisabled}
              /></label>`)}
          <button type="submit" part="submit" ?disabled=${a.busy}>
            ${a.localize.message("alertSubmit")}
          </button>
        </form>` : t}`;
}
export { u as actionState, h as release, _ as render, g as shortcut, m as syncExpiry };
