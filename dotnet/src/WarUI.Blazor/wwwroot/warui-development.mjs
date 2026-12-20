import { n as e } from "./warui-dev-warn.mjs";
import { t } from "./warui-emit-button-event.mjs";
import { t as n } from "./warui-is-button-development.mjs";
// packages/components/dist/components/button/features/development.js
var r = /* @__PURE__ */ new WeakMap();
function i(i, a, o) {
	if (n(i)) {
		if (o !== void 0) {
			let e = r.get(i);
			if (e || r.set(i, e = /* @__PURE__ */ new Set()), e.has(o)) return;
			e.add(o);
		}
		e("war-button", a.message, !0), i.onDevWarning?.(a), t(i, "button-dev-warning", a);
	}
}
function a(e, t, n, r) {
	i(e, {
		code: t,
		prop: n,
		value: "",
		suggestion: n,
		message: r
	}, t);
}
function o(e, t) {
	e.iconOnly && e.dot && !e.dotLabel && a(e, "dot-missing-label", "dotLabel", "dot on an icon-only button requires dotLabel."), e.imageSrc && !t && !e.imageAlt && !e.textContent?.trim() && a(e, "image-missing-name", "imageAlt", "image content without a label requires aria-label or imageAlt."), e.caret && !e.hasPopup && a(e, "caret-missing-popup", "hasPopup", "caret requires has-popup so the popup is announced."), e.querySelector("[slot] :is(a[href],button,input,select,textarea,[tabindex]), [slot]:is(a[href],button,input,select,textarea,[tabindex])") && a(e, "focusable-slot-content", "slot", "button slots must not contain focusable elements.");
}
function s(e) {
	let t = !!(e.label.trim() || e.getAttribute("aria-label")?.trim() || e.getAttribute("aria-labelledby")?.trim());
	e.iconOnly && !t && e.a11yWarnings && a(e, "icon-only-missing-name", "aria-label", "icon-only buttons require an accessible name via label, aria-label or aria-labelledby.");
	let n = (e.label || e.getAttribute("aria-label") || "").trim().toLowerCase(), r = (e.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
	!e.iconOnly && n && r && !n.includes(r) && a(e, "label-not-in-name", "aria-label", "the accessible name must contain the visible label (WCAG 2.5.3)."), o(e, t);
}
function c(e) {
	let t = [
		[
			e.download !== void 0 && !e.href,
			"download-without-href",
			"download",
			"download requires href; a <button> is rendered instead."
		],
		[
			!!e.href && e.type !== "button",
			"link-with-type",
			"type",
			"type has no effect on a link."
		],
		[
			e.target !== void 0 && !e.href,
			"target-without-href",
			"target",
			"target requires href."
		],
		[
			!!e.href && !!(e.formAction || e.formMethod),
			"form-override-on-link",
			"formAction",
			"form overrides have no effect on a link."
		],
		[
			e.asChild && e.children.length !== 1,
			"as-child-single-element",
			"asChild",
			"as-child expects exactly one element child."
		]
	];
	for (let [n, r, i, o] of t) n && a(e, r, i, `${o} (${r}) https://ui.warlockcode.com/components/button#${r}`);
}
function l(e) {
	return { updated() {
		n(e) && (s(e), c(e));
	} };
}
export { l as createController, s as emitContentWarnings, c as emitMisuseWarnings, i as emitWarning };
