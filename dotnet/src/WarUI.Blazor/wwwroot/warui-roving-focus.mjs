function e(e, t) {
	if (!e.rovingFocus || t.defaultPrevented || t.altKey || t.ctrlKey || t.metaKey) return;
	let n = t.target;
	if (!n?.closest || n.closest("war-stack") !== e || n.closest("input,textarea,select,[contenteditable=\"true\"]")) return;
	let r = Array.from(e.querySelectorAll("a[href],button,input,select,textarea,summary,[tabindex],[contenteditable=\"true\"]")).filter((t) => !t.matches(":disabled") && !t.closest("[hidden],[data-war-empty],[inert]") && t.closest("war-stack") === e), i = r.findIndex((e) => e === n || e.contains(n));
	if (i < 0) return;
	let a = e.getAxis(), o = a.endsWith("reverse"), s, c;
	if (a.startsWith("row")) {
		let t = e.resolvedDirection === "rtl" !== o;
		s = t ? "ArrowLeft" : "ArrowRight", c = t ? "ArrowRight" : "ArrowLeft";
	} else s = o ? "ArrowUp" : "ArrowDown", c = o ? "ArrowDown" : "ArrowUp";
	let l;
	if (t.key === s) l = (i + 1) % r.length;
	else if (t.key === c) l = (i - 1 + r.length) % r.length;
	else if (t.key === "Home") l = 0;
	else if (t.key === "End") l = r.length - 1;
	else return;
	t.preventDefault(), r[l]?.focus();
}
export { e as handleKeydown };
