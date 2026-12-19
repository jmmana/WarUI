// packages/components/dist/components/checkbox-group/features/navigation.js
var e = (e) => typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : e == null ? "" : "Option";
function t(e, t, a, o, s) {
	let c = e;
	c.roving && [
		"ArrowDown",
		"ArrowUp",
		"ArrowRight",
		"ArrowLeft"
	].includes(t.key) ? n(c, t, a, s) : c.roving && t.key.length === 1 && !t.ctrlKey && !t.metaKey && !t.altKey ? r(c, t, a, s) : i(c, t, a, o);
}
function n(e, t, n, r) {
	t.preventDefault();
	let i = ["ArrowDown", e.textDirection === "rtl" ? "ArrowLeft" : "ArrowRight"].includes(t.key) ? 1 : -1, a = e.flatten(e.visibleOptions(e.mappedOptions())).filter((t) => !e.isDisabled(t)), o = a.findIndex((e) => Object.is(e.value, n.value)), s = a.length ? a[(o + i + a.length) % a.length] : void 0;
	s && r[e.flatten(e.visibleOptions(e.mappedOptions())).findIndex((e) => Object.is(e.value, s.value))]?.focus();
}
function r(t, n, r, i) {
	t.typeahead += n.key.toLocaleLowerCase(t.localize.locale), t.typeaheadTimer && clearTimeout(t.typeaheadTimer), t.typeaheadTimer = setTimeout(() => {
		t.typeahead = "";
	}, 700);
	let a = t.flatten(t.visibleOptions(t.mappedOptions())), o = a.findIndex((e) => Object.is(e.value, r.value));
	for (let n = 1; n <= a.length; n++) {
		let r = (o + n) % a.length, s = a[r];
		if (s && !t.isDisabled(s) && (s.label ?? e(s.value)).toLocaleLowerCase(t.localize.locale).startsWith(t.typeahead)) {
			i[r]?.focus();
			break;
		}
	}
}
function i(e, t, n, r) {
	if (!e.rangeSelect || !t.shiftKey || !["ArrowDown", "ArrowUp"].includes(t.key)) return;
	t.preventDefault(), e.rangeAnchor === void 0 && (e.rangeAnchor = n.value);
	let i = r + (t.key === "ArrowDown" ? 1 : -1), a = e.flatten(e.visibleOptions(e.mappedOptions()))[i];
	a && !e.isDisabled(a) && (e.toggle(a.value, !0, !0), e.renderRoot.querySelectorAll("[data-value-index] input[type=\"checkbox\"]")[i]?.focus());
}
export { t as handle };
