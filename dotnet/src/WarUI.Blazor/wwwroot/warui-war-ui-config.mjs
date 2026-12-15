// packages/components/dist/base/war-ui-config.js
var e = {}, t = /* @__PURE__ */ new Set();
function n() {
	for (let e of [...t]) e();
}
var r = {
	get() {
		return e;
	},
	set(t) {
		e = {
			...e,
			...t
		}, n();
	},
	reset() {
		e = {}, n();
	},
	subscribe(e) {
		return t.add(e), () => {
			t.delete(e);
		};
	}
};
export { r as t };
