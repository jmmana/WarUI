// packages/components/dist/components/switch/features/schedule.js
var e = /* @__PURE__ */ new WeakMap(), t = (e) => e;
function n(e) {
	let n = t(e), r = Date.parse(n.schedule);
	if (!n.schedule || !Number.isFinite(r)) return "";
	let i = {
		...n.dateFormat ?? {
			dateStyle: "medium",
			timeStyle: "short"
		},
		...n.timeZone ? { timeZone: n.timeZone } : {},
		...n.calendar ? { calendar: n.calendar } : {},
		...n.numberingSystem ? { numberingSystem: n.numberingSystem } : {}
	}, a;
	try {
		a = new Intl.DateTimeFormat(n.activeLocale, i).format(r);
	} catch {
		a = new Intl.DateTimeFormat("en").format(r);
	}
	return n.msg("switchScheduledFor", { when: a });
}
function r(n, i) {
	let a = t(n), o = i - a.now();
	e.set(n, setTimeout(() => {
		o > 0x7fffffff ? r(n, i) : a.setChecked(!0);
	}, Math.min(o, 0x7fffffff)));
}
function i(t) {
	clearTimeout(e.get(t));
}
function a(e) {
	i(e);
	let n = t(e), a = Date.parse(n.schedule);
	n.schedule && Number.isFinite(a) && a > n.now() && r(e, a);
}
export { i as stop, a as sync, n as text };
