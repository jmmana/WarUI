import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/modal/features/actions.js
var n = (e) => e;
async function r(e) {
	let t = n(e);
	if (!e.loader || t.loaded) return;
	let r = { value: void 0 };
	t.loaded = r, e.loading = !0;
	try {
		r.value = await e.loader();
	} catch (e) {
		t.loaded = void 0, t.fail(e);
	} finally {
		e.loading = !1, t.requestUpdate();
	}
}
function i(e, t) {
	let r = [
		t.ctrlKey || t.metaKey ? "ctrl" : "",
		t.altKey ? "alt" : "",
		t.shiftKey ? "shift" : "",
		t.key.toLowerCase()
	].filter(Boolean).join("+"), i = e.shortcuts[r];
	return i ? (t.preventDefault(), t.stopPropagation(), n(e).activate(i), !0) : !1;
}
function a(r, i) {
	let a = n(r);
	return i === "body-extras" ? e`${r.template ? r.template(r.data) : t}${a.loaded?.value ?? t}${r.textAlternative ? e`<p part="alternative">${r.textAlternative}</p>` : t}${r.showKeys ? e`<p part="keys">${a.text("keys")}</p>` : t}` : e`${r.buttons.map((n, i) => e`<button
        type="button"
        part="button"
        data-value=${n.value}
        data-variant=${n.variant ?? "secondary"}
        ?data-default=${n.value === r.defaultAction}
        ?disabled=${n.disabled || r.busy || r.loading || n.variant === "danger" && !a.confirmed()}
        aria-posinset=${i + 1}
        aria-setsize=${r.buttons.length}
        aria-describedby=${n.hint ? `tip-${i}` : t}
        @click=${() => a.activate(n.value)}
        @focus=${() => a.showTip(n.hint ? n.value : "")}
        @pointerenter=${() => a.showTip(n.hint ? n.value : "")}
        @blur=${() => a.showTip("")}
      >
        ${n.label}
      </button>`)}${r.buttons.map((n, r) => n.hint ? e`<span
          class="hint"
          role="tooltip"
          part="tooltip"
          id="tip-${r}"
          ?hidden=${a.tip !== n.value}
          >${n.hint}</span
        >` : t)}`;
}
export { r as load, a as render, i as runShortcut };
