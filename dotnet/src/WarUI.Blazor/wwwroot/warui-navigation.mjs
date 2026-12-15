// packages/components/dist/components/checkbox-group/features/navigation.js
var e = (e) => typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : e == null ? "" : "Option";
function t(t, n, r, i, a) {
	let o = t;
	if (o.roving && [
		"ArrowDown",
		"ArrowUp",
		"ArrowRight",
		"ArrowLeft"
	].includes(n.key)) {
		n.preventDefault();
		let e = ["ArrowDown", o.textDirection === "rtl" ? "ArrowLeft" : "ArrowRight"].includes(n.key) ? 1 : -1, t = o.flatten(o.visibleOptions(o.mappedOptions())).filter((e) => !o.isDisabled(e)), i = t.findIndex((e) => Object.is(e.value, r.value)), s = t.length ? t[(i + e + t.length) % t.length] : void 0;
		s && a[o.flatten(o.visibleOptions(o.mappedOptions())).findIndex((e) => Object.is(e.value, s.value))]?.focus();
		return;
	}
	if (o.roving && n.key.length === 1 && !n.ctrlKey && !n.metaKey && !n.altKey) {
		o.typeahead += n.key.toLocaleLowerCase(o.localize.locale), o.typeaheadTimer && clearTimeout(o.typeaheadTimer), o.typeaheadTimer = setTimeout(() => {
			o.typeahead = "";
		}, 700);
		let t = o.flatten(o.visibleOptions(o.mappedOptions())), i = t.findIndex((e) => Object.is(e.value, r.value));
		for (let n = 1; n <= t.length; n++) {
			let r = (i + n) % t.length, s = t[r];
			if (s && !o.isDisabled(s) && (s.label ?? e(s.value)).toLocaleLowerCase(o.localize.locale).startsWith(o.typeahead)) {
				a[r]?.focus();
				break;
			}
		}
		return;
	}
	if (!o.rangeSelect || !n.shiftKey || !["ArrowDown", "ArrowUp"].includes(n.key)) return;
	n.preventDefault(), o.rangeAnchor === void 0 && (o.rangeAnchor = r.value);
	let s = i + (n.key === "ArrowDown" ? 1 : -1), c = o.flatten(o.visibleOptions(o.mappedOptions()))[s];
	c && !o.isDisabled(c) && (o.toggle(c.value, !0, !0), o.renderRoot.querySelectorAll("[data-value-index] input[type=\"checkbox\"]")[s]?.focus());
}
export { t as handle };
