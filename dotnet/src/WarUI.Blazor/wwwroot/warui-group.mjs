// packages/components/dist/components/checkbox/features/group.js
var e = (e) => e, t = !1, n = () => typeof globalThis.performance?.now == "function" ? globalThis.performance.now() : Date.now(), r = (e) => {
	let t = e.getRootNode();
	return t.querySelectorAll ? Array.from(t.querySelectorAll("war-checkbox")) : [e];
}, i = (e, t) => t ? r(e).find((e) => e.id === t) : void 0, a = (e, t) => e.getGroupMembers().find((e) => e[t] > 0)?.[t] ?? 0;
function o(t) {
	let n = e(t), r = a(n, "maxSelected");
	if (!(r > 0 && n.selectedCount >= r)) return !1;
	let i = n.localize.message("checkboxGroupMax", { count: r });
	return n.error = i, n.invalid = !0, n.groupConstraintError = !0, n.emit("checkbox-error", {
		code: "max-selection",
		limit: r,
		message: i
	}), !0;
}
function s(t) {
	let n = e(t), r = a(n, "minSelected");
	if (r) {
		if (n.selectedCount < r) {
			let e = n.localize.message("checkboxGroupMin", { count: r });
			n.error = e, n.invalid = !0, n.groupConstraintError = !0, n.emit("checkbox-error", {
				code: "min-selection",
				limit: r,
				selectedCount: n.selectedCount,
				message: e
			});
		} else n.groupConstraintError &&= (n.error = "", n.invalid = !1, !1);
	}
}
var c = (e) => e.map((e) => ({
	member: e,
	checked: e.checked,
	indeterminate: e.indeterminate
}));
function l(t) {
	let n = e(t);
	n.optimistic && !n.pendingGroupSnapshot && (n.pendingGroupSnapshot = c(n.getGroupMembers()));
}
function u(t, r, i) {
	let a = e(t), o = a.performanceMetrics ? n() : 0;
	return a.optimistic && !a.pendingGroupSnapshot && (a.pendingGroupSnapshot = c(r)), () => {
		a.performanceMetrics && a.emit("checkbox-metrics", {
			operation: "selectGroup",
			count: r.length,
			checked: i,
			durationMs: Math.max(0, n() - o)
		});
	};
}
function d(e, t, n) {
	if (e.checked === t && e.indeterminate === n) return;
	let r = e.detail(t, n, "programmatic");
	e.checked = t, e.indeterminate = n, e.emit("change", r), e.announceChanges && (e.announcement = n ? e.localize.message("checkboxIndeterminate") : t ? e.localize.message("checkboxChecked") : e.localize.message("checkboxUnchecked")), (e.name || e.parentId || e.childIds) && e.emitGroupChange();
}
function f(n) {
	let r = e(n), i = r.pendingGroupSnapshot;
	if (i) {
		r.pendingGroupSnapshot = null, t = !0;
		try {
			for (let e of i) d(e.member, e.checked, e.indeterminate);
		} finally {
			t = !1;
		}
	}
}
function p(n) {
	let a = e(n);
	if (!t) {
		t = !0;
		try {
			if (a.checked && a.getGroupMembers().some((e) => e.exclusive)) for (let e of a.getGroupMembers()) e !== a && e.setState(!1, !1, "programmatic");
			let e = /* @__PURE__ */ new Set([a]), t = (n) => {
				for (let r of n.childIds.split(/[ ,]+/).filter(Boolean)) {
					let a = i(n, r);
					a && !e.has(a) && (e.add(a), a.setState(n.checked, !1, "programmatic"), t(a));
				}
			};
			a.childIds && t(a);
			for (let e of r(a)) e !== a && (a.id && e.mirrorId === a.id || a.mirrorId && e.id === a.mirrorId) && d(e, a.checked, a.indeterminate);
			let n = i(a, a.parentId), o = /* @__PURE__ */ new Set();
			for (; n && !o.has(n);) {
				o.add(n);
				let e = n, t = e.childIds.split(/[ ,]+/).filter(Boolean).map((t) => i(e, t)).filter((e) => !!e);
				if (!t.length) break;
				let r = t.filter((e) => e.checked || e.indeterminate).length, a = r === t.length && t.every((e) => e.checked && !e.indeterminate);
				d(e, a, r > 0 && !a), n = i(e, e.parentId);
			}
		} finally {
			t = !1;
		}
	}
}
export { u as begin, l as capture, o as rejectsMaximum, f as rollback, p as sync, s as validateMinimum };
