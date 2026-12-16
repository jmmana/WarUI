// packages/components/dist/components/text-box/text-box-validation.js
var e = [
	"error",
	"warning",
	"info",
	"success"
];
function t(t, n, r) {
	return t.map((e) => ({
		severity: e.severity ?? "error",
		message: e.check(n, r)
	})).filter((e) => e.message).sort((t, n) => e.indexOf(t.severity) - e.indexOf(n.severity));
}
var n = class {
	changed;
	error = "";
	pending = !1;
	value;
	timer;
	controller;
	constructor(e) {
		this.changed = e;
	}
	update(e, t, n, r) {
		let i = t && r && e ? e : void 0;
		i !== this.value && (this.cancel(), this.value = i, this.error = "", i !== void 0 && (this.pending = !0, this.timer = setTimeout(() => {
			let e = this.controller = new AbortController(), n = (t) => {
				e.signal.aborted || (this.error = t, this.pending = !1, this.changed());
			};
			t(i, e.signal).then(n, () => n("Could not validate."));
		}, Math.max(0, n))));
	}
	cancel() {
		clearTimeout(this.timer), this.controller?.abort(), this.pending = !1, this.value = void 0;
	}
};
function r(e) {
	return [...e.querySelectorAll("war-text-box")].filter((e) => !e.validity.valid).map((e) => ({
		field: e,
		label: e.label,
		message: e.validationMessage
	}));
}
export { r as n, t as r, n as t };
